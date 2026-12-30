# Customer Churn Prediction

Predict whether a telecom customer will churn, and serve the prediction
through a small web app.

## The problem

Customer churn — losing subscribers to a competitor — is expensive. This
project trains a classifier on customer data and exposes it as a web app:
fill in a customer's details and get a churn prediction (0 = stays,
1 = churns).

## Dataset

`Backend/customer_churn_dataset-testing-master.csv` — 64,374 customers with
12 columns:

| Column | Meaning |
| --- | --- |
| CustomerID, Age, Gender | Customer identity and demographics |
| Tenure | Months with the company |
| Usage Frequency | Service uses per month |
| Support Calls | Support calls made |
| Payment Delay | Days late on payment |
| Subscription Type | Basic / Standard / Premium |
| Contract Length | Monthly / Quarterly / Annual |
| Total Spend | Total amount spent |
| Last Interaction | Days since last interaction |
| Churn | Target: 1 = churned, 0 = stayed |

The dataset has no missing values.

## Model

Logistic regression, trained in `Backend/mechine_learning.ipynb`:

- Features: gender, subscription type and contract length (label-encoded)
  plus payment delay — 4 features in total.
- Split: 80% train / 20% test (`random_state=42`).
- **Test accuracy: 77.19%.**

The trained model is saved as `model.pkl` at the repo root and loaded by
the API at startup.

See [`MODEL_CARD.md`](MODEL_CARD.md) for the model details and its
limitations — in particular, only 4 of the 12 dataset columns are used
as features, so signals such as tenure, support calls and total spend
are not seen by the model, and the API returns only the predicted class,
not a probability.

## Web app

- `Backend/main.py` — FastAPI app. `POST /predict` takes the four encoded
  features and returns `{"churn_prediction": 0 or 1}`; invalid encoded
  values or a negative payment delay are rejected with a 422 response, and
  if the model failed to load the endpoint returns 503. `GET /health`
  reports `{"status": "ok", "model_loaded": true/false}` for uptime
  checks. The static frontend is served from the same app when the
  `Frontend/` folder is present.
- `Frontend/` — `index.html`, `function.js`, `style.css`: a form that calls
  the API and shows the prediction.
- `Procfile` — runs the app with uvicorn (deployable to Railway/Heroku).

## How to run

```bash
pip install -r requirements.txt
uvicorn Backend.main:app --reload
```

Then open http://127.0.0.1:8000 in a browser.

To retrain the model, open `Backend/mechine_learning.ipynb` and repoint
the dataset path in the second cell to
`Backend/customer_churn_dataset-testing-master.csv` (it currently points
to a local Windows path), then run all cells — the notebook rewrites
`model.pkl`.

