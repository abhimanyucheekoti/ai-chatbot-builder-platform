from fastapi import APIRouter, Depends
from datetime import datetime, timedelta
from typing import Dict, Any, List

from app.models.message import Message
from app.models.bot import Bot
from app.core.deps import get_current_user
from app.models.user import User

router = APIRouter(tags=["Analytics"])


@router.get("/overview")
async def analytics_overview(user: User = Depends(get_current_user)) -> Dict[str, Any]:
    """
    High-level analytics for the current user across all their bots.
    - total_conversations: unique (bot_id, session_id) pairs
    - total_messages: total messages across those bots
    - leads_captured: placeholder for now (0 or derived later)
    """
    # Get all bots for this user
    bots = await Bot.find(Bot.user_id == str(user.id)).to_list()
    bot_ids = [str(b.id) for b in bots]

    if not bot_ids:
        return {
            "total_conversations": 0,
            "total_messages": 0,
            "leads_captured": 0,
        }

    # Use Mongo aggregations for reliable counts
    coll = Message.get_pymongo_collection()

    total_messages = await coll.count_documents({"bot_id": {"$in": bot_ids}})

    # Unique conversations = unique (bot_id, session_id) pairs
    convo_cursor = coll.aggregate(
        [
            {"$match": {"bot_id": {"$in": bot_ids}}},
            {"$group": {"_id": {"bot_id": "$bot_id", "session_id": "$session_id"}}},
            {"$count": "count"},
        ]
    )
    convo_doc = await convo_cursor.to_list(length=1)
    total_conversations = int(convo_doc[0]["count"]) if convo_doc else 0

    # TODO: once a lead model exists, compute real leads per user.
    leads_captured = 0

    return {
        "total_conversations": total_conversations,
        "total_messages": total_messages,
        "leads_captured": leads_captured,
    }


@router.get("/timeseries")
async def analytics_timeseries(
    days: int = 7,
    user: User = Depends(get_current_user),
) -> Dict[str, Any]:
    """
    Time-series analytics for charts.
    Returns daily counts for the last N days (default 7):
    - messages_per_day
    - conversations_per_day
    """
    if days < 1:
        days = 1
    if days > 60:
        days = 60

    bots = await Bot.find(Bot.user_id == str(user.id)).to_list()
    bot_ids = [str(b.id) for b in bots]

    if not bot_ids:
        today = datetime.utcnow().date()
        labels = [(today - timedelta(days=i)).isoformat() for i in reversed(range(days))]
        return {
            "labels": labels,
            "messages_per_day": [0] * days,
            "conversations_per_day": [0] * days,
        }

    start_date = datetime.utcnow().date() - timedelta(days=days - 1)
    start_dt = datetime.combine(start_date, datetime.min.time())

    coll = Message.get_pymongo_collection()

    # Prepare buckets (always return labels)
    labels: List[str] = []
    messages_per_day: List[int] = []
    conversations_per_day: List[int] = []

    day_index: Dict[str, int] = {}
    for i in range(days):
        d = start_date + timedelta(days=i)
        key = d.isoformat()
        day_index[key] = i
        labels.append(key)
        messages_per_day.append(0)
        conversations_per_day.append(0)

    # Aggregate messages per day
    match = {"bot_id": {"$in": bot_ids}, "created_at": {"$gte": start_dt}}

    # Messages/day
    msg_agg = coll.aggregate(
        [
            {"$match": match},
            {
                "$group": {
                    "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$created_at"}},
                    "count": {"$sum": 1},
                }
            },
        ]
    )
    for doc in await msg_agg.to_list(length=None):
        day = doc["_id"]
        if day in day_index:
            messages_per_day[day_index[day]] = int(doc["count"])

    # Conversations/day = distinct (bot_id, session_id) per day
    convo_agg = coll.aggregate(
        [
            {"$match": match},
            {
                "$group": {
                    "_id": {
                        "day": {"$dateToString": {"format": "%Y-%m-%d", "date": "$created_at"}},
                        "bot_id": "$bot_id",
                        "session_id": "$session_id",
                    }
                }
            },
            {"$group": {"_id": "$_id.day", "count": {"$sum": 1}}},
        ]
    )
    for doc in await convo_agg.to_list(length=None):
        day = doc["_id"]
        if day in day_index:
            conversations_per_day[day_index[day]] = int(doc["count"])

    return {
        "labels": labels,
        "messages_per_day": messages_per_day,
        "conversations_per_day": conversations_per_day,
    }

