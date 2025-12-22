// Logic inspected during Component Inspection and Unit Testing
// Purpose: To enforce business rules on job data inputs.

function validateSalaryInput(value) {
  // 1. Equivalence Check (Invalid Data Type)
  if (isNaN(value) || value === "") { 
    return "Error: Must be a valid number.";
  }
  
  // 2. Boundary Check (Negative Value Logic)
  if (value < 0) { 
    return "Error: Salary cannot be a negative value.";
  }

  // 3. Minimum Logical Value Check (Business Rule)
  if (value < 15000) {
    return "Error: Salary too low for this role.";
  }

  return null; // Input is valid
}

// Export for use in testing and application
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { validateSalaryInput };
}






























