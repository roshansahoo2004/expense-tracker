import { useState, useEffect } from "react";
import axios from "axios";
import { serverEndpoint } from "../config/appConfig";

function AddExpenseModal({ show, onClose, groupDetails, onExpenseAdded }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    amount: "",
    currency: "INR",
    category: "General",
    splitType: "equal", // 'equal' or 'custom'
    customSplits: {},
    excludedMembers: [],
  });

  const [loading, setLoading] = useState(false);

  const categories = [
    "General",
    "Food",
    "Transportation",
    "Entertainment",
    "Utilities",
    "Shopping",
    "Other",
  ];

  useEffect(() => {
    if (show && groupDetails) {
      // Initialize custom splits with equal amounts
      const equalAmount = 0;
      const customSplits = {};
      groupDetails.membersEmail.forEach((email) => {
        customSplits[email] = equalAmount;
      });
      setFormData((prev) => ({ ...prev, customSplits }));
    }
  }, [show, groupDetails]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // If amount changes and split type is equal, update custom splits
    if (name === "amount" && formData.splitType === "equal") {
      updateEqualSplit(value);
    }
  };

  const updateEqualSplit = (totalAmount) => {
    if (!groupDetails || !totalAmount) return;

    const includedMembers = groupDetails.membersEmail.filter(
      (email) => !formData.excludedMembers.includes(email),
    );

    const equalAmount = parseFloat(totalAmount) / includedMembers.length || 0;
    const customSplits = {};

    groupDetails.membersEmail.forEach((email) => {
      customSplits[email] = includedMembers.includes(email) ? equalAmount : 0;
    });

    setFormData((prev) => ({ ...prev, customSplits }));
  };

  const handleMemberToggle = (email) => {
    const isExcluded = formData.excludedMembers.includes(email);
    const newExcludedMembers = isExcluded
      ? formData.excludedMembers.filter((e) => e !== email)
      : [...formData.excludedMembers, email];

    setFormData((prev) => ({ ...prev, excludedMembers: newExcludedMembers }));

    // Update splits if in equal mode
    if (formData.splitType === "equal") {
      setTimeout(() => updateEqualSplit(formData.amount), 0);
    }
  };

  const handleCustomSplitChange = (email, amount) => {
    setFormData((prev) => ({
      ...prev,
      customSplits: { ...prev.customSplits, [email]: parseFloat(amount) || 0 },
    }));
  };

  const handleSplitTypeChange = (type) => {
    setFormData((prev) => ({ ...prev, splitType: type }));
    if (type === "equal") {
      updateEqualSplit(formData.amount);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Prepare split details
      const splitDetails = Object.entries(formData.customSplits)
        .filter(([email, amount]) => amount > 0)
        .map(([email, amount]) => ({
          memberEmail: email,
          amount: parseFloat(amount),
          isPaid: false,
        }));

      const requestData = {
        title: formData.title,
        description: formData.description,
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        groupId: groupDetails._id,
        category: formData.category,
        splitDetails,
      };

      const response = await axios.post(
        `${serverEndpoint}/expenses/create`,
        requestData,
        { withCredentials: true },
      );

      onExpenseAdded(response.data.expense);
      onClose();

      // Reset form
      setFormData({
        title: "",
        description: "",
        amount: "",
        currency: "INR",
        category: "General",
        splitType: "equal",
        customSplits: {},
        excludedMembers: [],
      });
    } catch (error) {
      console.error("Error creating expense:", error);
      alert(error.response?.data?.message || "Error creating expense");
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  const totalCustomSplit = Object.values(formData.customSplits).reduce(
    (sum, amount) => sum + (amount || 0),
    0,
  );
  const isCustomSplitValid =
    formData.splitType === "custom"
      ? Math.abs(totalCustomSplit - parseFloat(formData.amount || 0)) < 0.01
      : true;

  return (
    <div
      className="modal fade show"
      style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Add New Expense</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Category</label>
                    <select
                      className="form-control"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="2"
                />
              </div>

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Amount *</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      name="amount"
                      value={formData.amount}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Currency</label>
                    <select
                      className="form-control"
                      name="currency"
                      value={formData.currency}
                      onChange={handleInputChange}
                    >
                      <option value="INR">INR</option>
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Split Type</label>
                <div className="btn-group w-100" role="group">
                  <input
                    type="radio"
                    className="btn-check"
                    name="splitType"
                    id="equal"
                    checked={formData.splitType === "equal"}
                    onChange={() => handleSplitTypeChange("equal")}
                  />
                  <label className="btn btn-outline-primary" htmlFor="equal">
                    Equal Split
                  </label>

                  <input
                    type="radio"
                    className="btn-check"
                    name="splitType"
                    id="custom"
                    checked={formData.splitType === "custom"}
                    onChange={() => handleSplitTypeChange("custom")}
                  />
                  <label className="btn btn-outline-primary" htmlFor="custom">
                    Custom Split
                  </label>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Members</label>
                <div className="border rounded p-3">
                  {groupDetails?.membersEmail?.map((email) => (
                    <div key={email} className="row align-items-center mb-2">
                      <div className="col-md-1">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={!formData.excludedMembers.includes(email)}
                          onChange={() => handleMemberToggle(email)}
                        />
                      </div>
                      <div className="col-md-6">
                        <span className="text-truncate">{email}</span>
                      </div>
                      <div className="col-md-5">
                        <div className="input-group input-group-sm">
                          <span className="input-group-text">₹</span>
                          <input
                            type="number"
                            step="0.01"
                            className="form-control"
                            value={formData.customSplits[email] || 0}
                            onChange={(e) =>
                              handleCustomSplitChange(email, e.target.value)
                            }
                            disabled={
                              formData.splitType === "equal" ||
                              formData.excludedMembers.includes(email)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  {formData.splitType === "custom" && (
                    <div className="mt-2">
                      <small
                        className={`d-block ${isCustomSplitValid ? "text-success" : "text-danger"}`}
                      >
                        Total Split: ₹{totalCustomSplit.toFixed(2)} / ₹
                        {parseFloat(formData.amount || 0).toFixed(2)}
                        {!isCustomSplitValid && " - Amounts do not match!"}
                      </small>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || !isCustomSplitValid}
              >
                {loading ? "Creating..." : "Create Expense"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddExpenseModal;
