const form = document.getElementById('churnForm');
const resultDiv = document.getElementById('result');
const submitButton = form.querySelector('button[type="submit"]');

// FastAPI validation errors (422) return detail as a list of objects,
// while other errors return it as a string. Handle both shapes.
function formatDetail(detail) {
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || JSON.stringify(item)).join('; ');
  }
  return '';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = {
    Gender_encoded: parseInt(document.getElementById('gender').value, 10),
    Subscription_Type_encoded: parseInt(document.getElementById('subscription').value, 10),
    Contract_Length_encoded: parseInt(document.getElementById('contract').value, 10),
    Payment_Delay: parseInt(document.getElementById('delay').value, 10)
  };

  const encodedFields = [
    data.Gender_encoded,
    data.Subscription_Type_encoded,
    data.Contract_Length_encoded,
  ];
  if (encodedFields.some((value) => !Number.isInteger(value))) {
    resultDiv.style.display = 'block';
    resultDiv.className = 'result yes';
    resultDiv.textContent = 'Please choose an option in every field';
    return;
  }

  if (!Number.isInteger(data.Payment_Delay) || data.Payment_Delay < 0) {
    resultDiv.style.display = 'block';
    resultDiv.className = 'result yes';
    resultDiv.textContent = 'Please enter a payment delay of 0 or more days';
    return;
  }

  submitButton.disabled = true;
  // Do not leave the form disabled forever if the server never replies.
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch('/predict', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data),
      signal: controller.signal
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      resultDiv.style.display = 'block';
      resultDiv.className = 'result yes';
      resultDiv.textContent = 'Error: ' + (formatDetail(result.detail) || result.error || 'Prediction failed');
      return;
    }

    resultDiv.style.display = 'block';
    
    // The backend returns { "churn_prediction": 1 } for churn, 0 for no churn
    if(result.churn_prediction === 1) {
      resultDiv.className = 'result yes';
      resultDiv.textContent = 'Customer is likely to churn';
    } else if (result.churn_prediction === 0) {
      resultDiv.className = 'result no';
      resultDiv.textContent = 'Customer is not likely to churn';
    } else if (result.error) {
      resultDiv.className = 'result yes';
      resultDiv.textContent = 'Error: ' + result.error;
    } else {
      resultDiv.className = 'result yes';
      resultDiv.textContent = 'Unexpected response from server';
    }

  } catch (err) {
    resultDiv.style.display = 'block';
    resultDiv.className = 'result yes';
    resultDiv.textContent = err.name === 'AbortError'
      ? 'Error: Prediction timed out. Please try again.'
      : 'Error: Could not get prediction';
    console.error(err);
  } finally {
    clearTimeout(timeoutId);
    submitButton.disabled = false;
  }
});