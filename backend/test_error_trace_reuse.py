
from sqlalchemy import select

from app.db.session import sessionLocal
from app.models.experiment import Experiment
from app.models.dataset_record import DatasetRecord
from app.models.trace import Trace
from app.services.execution_persistence import persist_execution_error


db = sessionLocal()

try:
    experiment = db.get(Experiment, 1)
    record = db.get(DatasetRecord, 1)

    if not experiment or not record:
        raise ValueError("Experiment or dataset record not found")

    # First failure
    trace1 = persist_execution_error(
        db,
        experiment,
        record,
        Exception("First test error"),
    )

    print("First trace ID:", trace1.id)
    print("First error:", trace1.error_message)

    # Second failure for the same record
    trace2 = persist_execution_error(
        db,
        experiment,
        record,
        Exception("Second test error"),
    )

    print("\nSecond trace ID:", trace2.id)
    print("Second error:", trace2.error_message)

    # Count matching error traces
    traces = db.scalars(
        select(Trace).where(
            Trace.experiment_id == experiment.id,
            Trace.dataset_record_id == record.id,
            Trace.status == "error",
        )
    ).all()

    print("\nTotal matching error traces:", len(traces))

finally:
    db.close()
