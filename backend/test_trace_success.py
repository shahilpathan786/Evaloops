
from sqlalchemy import select

from app.db.session import sessionLocal
from app.models.experiment import Experiment
from app.models.dataset import Dataset
from app.models.dataset_record import DatasetRecord
from app.models.model_config import ModelConfig
from app.models.evaluation_result import EvaluationResult
from app.models.trace import Trace
from app.services.execution_persistence import persist_execution_result


db = sessionLocal()

test_experiment = None
test_record = None

try:
    # Fetch existing configuration without modifying it
    dataset = db.get(Dataset, 1)
    model_config = db.get(ModelConfig, 2)

    if not dataset or not model_config:
        raise ValueError("Dataset or model configuration not found")

    if dataset.project_id != model_config.project_id:
        raise ValueError("Dataset and model config belong to different projects")

    # Create a dedicated temporary experiment
    test_experiment = Experiment(
        project_id=dataset.project_id,
        dataset_id=dataset.id,
        model_config_id=model_config.id,
        status="queued",
        total_records=1,
    )

    db.add(test_experiment)
    db.flush()

    # Create a dedicated temporary dataset record
    test_record = DatasetRecord(
        dataset_id=dataset.id,
        input="TEMPORARY EVALOPS SUCCESS TRACE TEST",
        expected_output=None,
        context=None,
    )

    db.add(test_record)
    db.commit()

    db.refresh(test_experiment)
    db.refresh(test_record)

    print("Temporary experiment:", test_experiment.id)
    print("Temporary record:", test_record.id)

    # Test persistence without calling an external AI provider
    fake_result = {
        "input": test_record.input,
        "output": "Temporary successful test output",
        "latency_ms": 100.0,
        "prompt_tokens": 10,
        "completion_tokens": 20,
        "total_tokens": 30,
    }

    result = persist_execution_result(
        db,
        test_experiment,
        test_record,
        fake_result,
    )

    print("\n--- SUCCESS PERSISTENCE TEST ---")
    print("Evaluation Result ID:", result["evaluation_result"].id)
    print("Trace ID:", result["trace"].id)
    print("Experiment ID:", result["trace"].experiment_id)
    print("Dataset ID:", result["trace"].dataset_id)
    print("Dataset Record ID:", result["trace"].dataset_record_id)
    print("Status:", result["trace"].status)

    # Verify the persisted values
    assert result["trace"].experiment_id == test_experiment.id
    assert result["trace"].dataset_id == dataset.id
    assert result["trace"].dataset_record_id == test_record.id
    assert result["trace"].status == "success"

    print("\nSUCCESS: All relationship IDs are correct.")

except Exception:
    db.rollback()
    raise

finally:
    # Delete temporary test data in dependency order
    if test_experiment is not None:
        experiment_id = test_experiment.id
        record_id = test_record.id if test_record is not None else None

        try:
            # 1. Delete traces first
            db.query(Trace).filter(
                Trace.experiment_id == experiment_id
            ).delete(synchronize_session=False)

            # 2. Delete evaluation results
            db.query(EvaluationResult).filter(
                EvaluationResult.experiment_id == experiment_id
            ).delete(synchronize_session=False)

            # 3. Delete temporary experiment
            experiment = db.get(Experiment, experiment_id)
            if experiment:
                db.delete(experiment)

            # 4. Delete temporary dataset record
            if record_id is not None:
                record = db.get(DatasetRecord, record_id)
                if record:
                    db.delete(record)

            db.commit()
            print("\nCLEANUP: Successful")

        except Exception as cleanup_error:
            db.rollback()
            print("\nCLEANUP ERROR:", cleanup_error)
            print("Temporary experiment ID:", experiment_id)
            print("Temporary record ID:", record_id)

    db.close()
