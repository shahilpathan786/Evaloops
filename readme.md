# EvalOps 🚀
### LLM Evaluation & Observability Platform

**Evaluate. Experiment. Observe. Improve.**

EvalOps is an LLM evaluation and observability platform designed to organize model experiments, manage evaluation datasets and prompts, persist execution results, and track successful and failed LLM executions.

It provides a structured backend for running repeatable LLM experiments while maintaining execution history, enabling developers to inspect results and resume interrupted evaluations without unnecessarily repeating successful executions.

> 🚧 **Project Status:** Actively under development.

---

## ✨ Key Features

### 📂 Dataset Management
- Create and manage evaluation datasets.
- Upload datasets using CSV and JSON formats.
- Store individual dataset records.
- Support dataset record pagination.
- Validate dataset ownership and uploaded data.

### 🤖 Model Configuration
- Configure LLM providers and models.
- Store model-specific configurations.
- Manage model configurations at the project level.
- Initial provider integration with Groq.

### 📝 Prompt Management
- Create and manage prompts.
- Support prompt versioning.
- Store system messages and prompt templates.
- Maintain multiple prompt versions within projects.

### 🧪 Experiment Management
- Create experiments using datasets and model configurations.
- Associate experiments with optional prompts.
- Track experiment execution status.
- Maintain experiment execution history.

### ⚡ Execution Engine
- Execute dataset records independently.
- Integrate LLM inference through Groq.
- Capture generated outputs and execution latency.
- Track token consumption, including prompt, completion, and total tokens.
- Handle individual record failures without immediately stopping the entire experiment.

### 🔄 Resumable Execution
- Resume experiments that previously failed.
- Skip records that have already been successfully processed.
- Retry failed records.
- Preserve successful results across execution attempts.
- Maintain partial evaluation results instead of discarding completed work.

### 🔍 Execution Tracing
- Persist successful and failed execution traces.
- Associate traces with projects, experiments, datasets, model configurations and dataset records.
- Store execution inputs, outputs, latency and token usage.
- Update existing error traces for repeated failures of the same experiment and dataset record.

### 🔐 Authentication
- JWT-based authentication.
- Protected API endpoints.
- User-specific resource ownership.

---

## 🏗️ Architecture

EvalOps follows a modular backend architecture built with FastAPI and PostgreSQL.

```mermaid
flowchart TD
    A[User / Client] --> B[FastAPI Backend]
    B --> C[JWT Authentication]
    C --> D[API Layer]

    D --> E[Project Management]
    D --> F[Dataset Management]
    D --> G[Model Configuration]
    D --> H[Prompt Management]
    D --> I[Experiment Management]

    I --> J[Experiment Runner]
    J --> K[Dataset Records]
    J --> L[Groq LLM API]

    L --> M[Execution Results]
    M --> N[Evaluation Results]
    M --> O[Execution Traces]

    N --> P[(PostgreSQL)]
    O --> P
    E --> P
    F --> P
    G --> P
    H --> P
    I --> P
```

---

## 🔄 How Execution Works

One of the core features of EvalOps is its resumable experiment execution mechanism.

```mermaid
flowchart TD
    A[Create Experiment] --> B[Start Execution]
    B --> C[Fetch Dataset Records]
    C --> D[Check Existing Successful Results]
    D --> E{Already Successful?}

    E -->|Yes| F[Skip Record]
    E -->|No| G[Execute LLM Request]

    G --> H{Execution Successful?}

    H -->|Yes| I[Persist Evaluation Result]
    I --> J[Save Success Trace]

    H -->|No| K[Save or Update Error Trace]

    F --> L[Process Next Record]
    J --> L
    K --> L

    L --> M{More Records?}
    M -->|Yes| D
    M -->|No| N[Determine Experiment Status]

    N --> O[Completed or Failed]
```

### Why Resumable Execution?

Consider an experiment containing 100 dataset records.

- 85 records execute successfully.
- 15 records fail due to API errors or other execution problems.
- The experiment is marked as failed.
- When execution is restarted, the system skips the 85 successful records and retries the remaining 15.

This avoids unnecessary API calls, reduces repeated computation and preserves previously generated results.

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| Language | Python |
| Backend Framework | FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Authentication | JWT |
| LLM Provider | Groq API |
| Data Validation | Pydantic |
| API Documentation | Swagger / OpenAPI |
| Version Control | Git & GitHub |

---

## 🗄️ Database Design

EvalOps uses a relational database structure to maintain relationships between projects, datasets, experiments and execution records.

### Core Database Models

| Model | Responsibility |
|---|---|
| Users | User accounts and authentication |
| Projects | Organize evaluation resources |
| Datasets | Store evaluation datasets |
| DatasetRecords | Store individual evaluation inputs |
| ModelConfigs | Store LLM provider and model settings |
| Prompts | Manage prompt templates and versions |
| Experiments | Track evaluation experiment execution |
| EvaluationResults | Persist generated outputs and execution results |
| Traces | Store successful and failed execution details |

The database relationships are managed using SQLAlchemy, with Alembic handling schema migrations.

---

## 📡 API Overview

EvalOps exposes REST APIs through FastAPI.

| Module | Functionality |
|---|---|
| Authentication | User registration and login |
| Projects | Project management |
| Datasets | Dataset creation and management |
| Dataset Records | Record management and pagination |
| Dataset Upload | CSV and JSON ingestion |
| Model Configs | LLM configuration management |
| Prompts | Prompt creation and versioning |
| Experiments | Experiment creation and tracking |
| Execution | Run and resume experiments |
| Evaluation Results | Retrieve persisted execution results |
| Traces | Inspect execution history |

### Interactive API Documentation

Once the backend is running, access:

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Python 3.10+
- PostgreSQL
- Git
- Groq API key

### 1. Clone the Repository

```bash
git clone https://github.com/shahilpathan786/Evaloops.git

cd Evaloops
```

### 2. Navigate to Backend

```bash
cd backend
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

Activate it:

**Windows:**

```powershell
.\venv\Scripts\Activate.ps1
```

**Linux / macOS:**

```bash
source venv/bin/activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure Environment Variables

Create a `.env` file in the backend directory.

```env
DATABASE_URL=postgresql://username:password@localhost:5432/evalops_db

GROQ_API_KEY=your_groq_api_key
```

Use the exact variable names expected by your application configuration.

### 6. Run Database Migrations

```bash
alembic upgrade head
```

### 7. Start the FastAPI Server

```bash
uvicorn app.main:app --reload
```

### 8. Explore the API

Open:

```text
http://localhost:8000/docs
```

---

## 📊 Engineering Highlights

Some of the important engineering challenges addressed during development:

- **Execution Persistence:** Persisting generated outputs and traces in PostgreSQL to maintain execution history.
- **Failure Isolation:** Handling individual record failures without losing previously successful execution results.
- **Resumability:** Identifying successfully processed records and skipping them during subsequent execution attempts.
- **Trace Reuse:** Updating existing error traces instead of creating duplicate error traces for repeated failures.
- **Database Integrity:** Maintaining relationships between experiments, datasets, dataset records and execution traces.
- **Schema Evolution:** Managing database changes using Alembic migrations.

---

## 🗺️ Roadmap

EvalOps is actively evolving. Planned improvements include:

- [ ] Advanced LLM evaluation metrics.
- [ ] Automated evaluation scoring and comparisons.
- [ ] Support for additional LLM providers.
- [ ] Async experiment execution.
- [ ] Background task processing with Celery and Redis.
- [ ] Experiment comparison dashboard.
- [ ] Interactive frontend using Next.js and TypeScript.
- [ ] Advanced observability and analytics.
- [ ] Docker-based deployment.
- [ ] Production deployment and monitoring.

---

## 🎯 Project Goals

The long-term goal of EvalOps is to provide developers with a centralized platform for:

- Managing LLM evaluation datasets.
- Comparing model and prompt configurations.
- Running repeatable evaluation experiments.
- Tracking execution performance and token consumption.
- Inspecting failures and execution traces.
- Building more reliable LLM applications.

---

## 👨‍💻 Author

**Shahil Pathan**

AI/ML | Generative AI | Backend Development

- GitHub: [@shahilpathan786](https://github.com/shahilpathan786)

---

## ⭐ Support

If you find EvalOps interesting, consider giving the repository a ⭐ on GitHub.

**Built with Python, FastAPI and a passion for building reliable AI systems.**