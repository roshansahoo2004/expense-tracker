import { useState } from "react";
import { serverEndpoint } from "../config/appConfig";

function ExpenseCard({ expense, currentUserEmail, onExpenseDeleted }) {
  const [showDetails, setShowDetails] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this expense?")) {
      return;
    }

    setDeleting(true);
    try {
      const response = await fetch(
        `${serverEndpoint}/expenses/${expense._id}/delete`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      if (response.ok) {
        onExpenseDeleted(expense._id);
      } else {
        const error = await response.json();
        alert(error.message || "Error deleting expense");
      }
    } catch (error) {
      console.error("Error deleting expense:", error);
      alert("Error deleting expense");
    } finally {
      setDeleting(false);
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      Food: "🍽️",
      Transportation: "🚗",
      Entertainment: "🎬",
      Utilities: "⚡",
      Shopping: "🛒",
      General: "💰",
      Other: "📝",
    };
    return icons[category] || "💰";
  };

  const userSplit = expense.splitDetails.find(
    (split) => split.memberEmail === currentUserEmail,
  );

  return (
    <div className="card mb-3">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <div className="flex-grow-1">
            <div className="d-flex align-items-center mb-2">
              <span className="me-2" style={{ fontSize: "1.2em" }}>
                {getCategoryIcon(expense.category)}
              </span>
              <h6 className="card-title mb-0 me-2">{expense.title}</h6>
              {expense.isSettled && (
                <span className="badge bg-success ms-2">Settled</span>
              )}
            </div>

            <div className="row text-muted small">
              <div className="col-md-6">
                <div>
                  <strong>Total:</strong> ₹{expense.amount}
                </div>
                <div>
                  <strong>Paid by:</strong> {expense.paidBy}
                </div>
              </div>
              <div className="col-md-6">
                <div>
                  <strong>Category:</strong> {expense.category}
                </div>
                <div>
                  <strong>Date:</strong> {formatDate(expense.createdAt)}
                </div>
              </div>
            </div>

            {userSplit && (
              <div className="mt-2">
                <span
                  className={`badge ${userSplit.isPaid ? "bg-success" : "bg-warning"}`}
                >
                  Your share: ₹{userSplit.amount}
                  {userSplit.isPaid ? " (Paid)" : " (Pending)"}
                </span>
              </div>
            )}

            {expense.description && (
              <div className="mt-2">
                <small className="text-muted">{expense.description}</small>
              </div>
            )}
          </div>

          <div className="d-flex flex-column align-items-end">
            <button
              className="btn btn-sm btn-outline-secondary mb-2"
              onClick={() => setShowDetails(!showDetails)}
            >
              {showDetails ? "Hide" : "Details"}
            </button>

            {expense.paidBy === currentUserEmail && !expense.isSettled && (
              <button
                className="btn btn-sm btn-outline-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "..." : "Delete"}
              </button>
            )}
          </div>
        </div>

        {showDetails && (
          <div className="mt-3 pt-3 border-top">
            <h6>Split Details:</h6>
            <div className="row">
              {expense.splitDetails.map((split) => (
                <div key={split.memberEmail} className="col-md-6 mb-2">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="text-truncate me-2">
                      {split.memberEmail}
                    </span>
                    <div>
                      <span className="me-2">₹{split.amount}</span>
                      <span
                        className={`badge ${split.isPaid ? "bg-success" : "bg-warning"}`}
                      >
                        {split.isPaid ? "Paid" : "Pending"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ExpenseCard;
