from flask import Flask, render_template, request, jsonify
import datetime
from database import init_db
from agents.expense_agent import add_expense
from agents.budget_agent import generate_budget
from agents.fraud_agent import check_fraud
from agents.investment_agent import get_recommendation

app = Flask(__name__)

# Initialize database tables automatically on startup
init_db()


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/expense', methods=['POST'])
def expense():
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be a valid JSON object"}), 400
        
    amount = data.get("amount")
    category = data.get("category")
    description = data.get("description")
    
    # Validate present fields
    if amount is None or category is None or description is None:
        return jsonify({"error": "Missing required fields: amount, category, description"}), 400
        
    # Validate amount type and value
    try:
        amount_val = float(amount)
        if amount_val <= 0:
            return jsonify({"error": "Amount must be a positive number"}), 400
    except (ValueError, TypeError):
        return jsonify({"error": "Amount must be a numeric value"}), 400
        
    # Validate category type and content
    if not isinstance(category, str) or not category.strip():
        return jsonify({"error": "Category must be a non-empty string"}), 400
        
    # Validate description type and content
    if not isinstance(description, str) or not description.strip():
        return jsonify({"error": "Description must be a non-empty string"}), 400
        
    # Call expense agent logic
    result = add_expense(amount_val, category.strip(), description.strip())
    return jsonify(result)


@app.route('/budget', methods=['POST'])
def budget():
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be a valid JSON object"}), 400
        
    salary = data.get("salary")
    if salary is None:
        return jsonify({"error": "Missing required field: salary"}), 400
        
    try:
        salary_val = float(salary)
        if salary_val < 0:
            return jsonify({"error": "Salary cannot be negative"}), 400
    except (ValueError, TypeError):
        return jsonify({"error": "Salary must be a numeric value"}), 400
        
    # Call budget agent logic
    result = generate_budget(salary_val)
    return jsonify(result)


@app.route('/fraud', methods=['POST'])
def fraud():
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be a valid JSON object"}), 400
        
    amount = data.get("amount")
    location = data.get("location")
    time = data.get("time")
    
    # Validate amount (required, numeric, positive)
    if amount is None:
        return jsonify({"error": "Missing required field: amount"}), 400
    try:
        amount_val = float(amount)
        if amount_val <= 0:
            return jsonify({"error": "Amount must be a positive number"}), 400
    except (ValueError, TypeError):
        return jsonify({"error": "Amount must be a numeric value"}), 400
        
    # Validate location (required, string)
    if not location or not isinstance(location, str) or not location.strip():
        return jsonify({"error": "Missing or invalid required field: location"}), 400
        
    # Validate time (required, HH:MM format)
    if not time:
        return jsonify({"error": "Missing required field: time"}), 400
    try:
        # Verify it conforms to HH:MM format
        datetime.datetime.strptime(str(time), "%H:%M")
    except (ValueError, TypeError):
        return jsonify({"error": "Time must be in HH:MM format (e.g. 23:45)"}), 400
        
    # Extract optional fields
    previous_location = data.get("previous_location")
    if previous_location is not None:
        if not isinstance(previous_location, str):
            return jsonify({"error": "previous_location must be a string"}), 400
            
    transaction_count_today = data.get("transaction_count_today", 0)
    if transaction_count_today is not None:
        try:
            transaction_count_today_val = int(transaction_count_today)
            if transaction_count_today_val < 0:
                return jsonify({"error": "transaction_count_today must be a non-negative integer"}), 400
        except (ValueError, TypeError):
            return jsonify({"error": "transaction_count_today must be an integer"}), 400
    else:
        transaction_count_today_val = 0
        
    # Call fraud agent logic
    result = check_fraud(
        amount=amount_val,
        location=location.strip(),
        time=str(time).strip(),
        previous_location=previous_location.strip() if previous_location else None,
        transaction_count_today=transaction_count_today_val
    )
    return jsonify(result)


@app.route('/investment', methods=['POST'])
def investment():
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be a valid JSON object"}), 400
        
    company = data.get("company")
    if company is None:
        return jsonify({"error": "Missing required field: company"}), 400
        
    if not isinstance(company, str) or not company.strip():
        return jsonify({"error": "Company must be a non-empty string"}), 400
        
    # Call investment agent logic
    result = get_recommendation(company.strip())
    if "error" in result:
        # Return 404 if company was not found
        if "not found" in result["error"]:
            return jsonify(result), 404
        # Return 400 for other lookup/file errors
        return jsonify(result), 400
        
    return jsonify(result)


if __name__ == '__main__':
    app.run(port=5000, debug=True)




