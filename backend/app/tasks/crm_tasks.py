from app.celery_app import celery_app
from app.services.crm_dispatcher import send_lead_to_crm

@celery_app.task(bind=True, autoretry_for=(Exception,), retry_backoff=10, retry_kwargs={"max_retries": 5})
def push_lead_task(integration_data, lead_data):
    send_lead_to_crm(integration_data, lead_data)
