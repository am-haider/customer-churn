# Model Card — Customer Churn Prediction

## Model

Logistic regression, trained in `Backend/mechine_learning.ipynb` and served
by the FastAPI app in `Backend/main.py`. The trained model is saved as
`model.pkl` at the repository root and loaded by the API at startup.

## Data

`Backend/customer_churn_dataset-testing-master.csv` — 64,374 telecom
customers, 12 columns, no missing values. The target is `Churn`
(1 = churned, 0 = stayed).

Only **4 of the available columns** are used as features:

- Gender (label-encoded)
- Subscription Type — Basic / Standard / Premium (label-encoded)
- Contract Length — Monthly / Quarterly / Annual (label-encoded)
- Payment Delay (days late on payment)

Columns such as tenure, usage frequency, support calls and total spend
are present in the dataset but are not used by this model.

## Reported results

- 80% train / 20% test split (`random_state=42`).
- **Test accuracy: 77.19%.**

No per-class precision/recall or probability calibration figures are
reported, and the API returns only the predicted class
(`{"churn_prediction": 0 or 1}`), not a probability.

## Limitations

- With only four features, the model cannot see strong churn signals
  such as tenure, support-call history or spending changes.
- Label encoding treats subscription type and contract length as ordered
  numbers, which imposes an ordering the categories may not have.
- Accuracy alone can hide poor detection of the minority class; check
  precision and recall for churners before using this for retention
  decisions.
- The API expects the already-encoded feature values and rejects
  out-of-range encodings or a negative payment delay with a 422 response;
  if the model failed to load it returns 503. `GET /health` reports
  whether the model loaded.

## API

`GET /health` reports whether the model loaded. `POST /predict` takes
the four encoded features as JSON, for example:

```json
{
  "Gender_encoded": 0,
  "Subscription_Type_encoded": 1,
  "Contract_Length_encoded": 2,
  "Payment_Delay": 5
}
```

`Gender_encoded` must be 0–1, `Subscription_Type_encoded` and
`Contract_Length_encoded` must be 0–2, and `Payment_Delay` must not be
negative; values outside those ranges are rejected with a 422 response.
The reply is `{"churn_prediction": 0 or 1}` (1 = churned, 0 = stayed),
or a 503 response if the model failed to load.

## How to run

```bash
pip install -r requirements.txt
uvicorn Backend.main:app --reload
```

Then open http://127.0.0.1:8000 in a browser.
