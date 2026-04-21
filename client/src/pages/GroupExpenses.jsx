import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import { serverEndpoint } from "../config/appConfig";
import AddExpenseModal from "../components/AddExpenseModal";
import ExpenseCard from "../components/ExpenseCard";
import BalanceSummary from "../components/BalanceSummary";

function GroupExpenses() {
  // 1. Get the groupId from the URL
  const { groupId } = useParams();

  // State management
  const [groupDetails, setGroupDetails] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Fetch group details
  const fetchGroupDetails = async () => {
    try {
      const response = await axios.get(`${serverEndpoint}/groups/my-groups`, {
        withCredentials: true,
      });
      const groups = response.data;
      const targetGroup = groups.find((group) => group._id === groupId);
      setGroupDetails(targetGroup);

      // Get current user from context/auth - for now using admin email as example
      // In real app, this would come from auth context
      setCurrentUser({
        email: targetGroup?.membersEmail?.[0] || "user@example.com",
      });
    } catch (error) {
      console.error("Error fetching group details:", error);
    }
  };

  // Fetch expenses for the group
  const fetchExpenses = async () => {
    try {
      const response = await axios.get(
        `${serverEndpoint}/expenses/group/${groupId}`,
        { withCredentials: true },
      );
      setExpenses(response.data);
    } catch (error) {
      console.error("Error fetching expenses:", error);
    }
  };

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchGroupDetails(), fetchExpenses()]);
      setLoading(false);
    };

    if (groupId) {
      loadData();
    }
  }, [groupId, refreshTrigger]);

  // Handle new expense added
  const handleExpenseAdded = (newExpense) => {
    setExpenses((prev) => [newExpense, ...prev]);
    setRefreshTrigger((prev) => prev + 1); // Trigger balance refresh
  };

  // Handle expense deleted
  const handleExpenseDeleted = (expenseId) => {
    setExpenses((prev) => prev.filter((expense) => expense._id !== expenseId));
    setRefreshTrigger((prev) => prev + 1); // Trigger balance refresh
  };

  // Handle group settled
  const handleGroupSettled = () => {
    setRefreshTrigger((prev) => prev + 1); // Refresh all data
    // Update group details locally
    setGroupDetails((prev) => ({
      ...prev,
      paymentStatus: { ...prev.paymentStatus, isPaid: true },
    }));
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading group expenses...</p>
        </div>
      </div>
    );
  }

  if (!groupDetails) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          Group not found or you don't have access to this group.
        </div>
        <Link to="/dashboard" className="btn btn-primary">
          Back to Groups
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      {/* Breadcrumb Navigation */}
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Groups</Link>
          </li>
          <li className="breadcrumb-item active">
            {groupDetails.name} - Expenses
          </li>
        </ol>
      </nav>

      {/* Group Header */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-md-8">
              <div className="d-flex align-items-center">
                {groupDetails.thumbnail && (
                  <img
                    src={groupDetails.thumbnail}
                    alt={groupDetails.name}
                    className="rounded-circle me-3"
                    width="60"
                    height="60"
                  />
                )}
                <div>
                  <h3 className="mb-1">{groupDetails.name}</h3>
                  <p className="text-muted mb-1">{groupDetails.description}</p>
                  <small className="text-muted">
                    Members: {groupDetails.membersEmail.join(", ")}
                  </small>
                </div>
              </div>
            </div>
            <div className="col-md-4 text-end">
              {!groupDetails.paymentStatus?.isPaid && (
                <button
                  className="btn btn-primary"
                  onClick={() => setShowAddExpenseModal(true)}
                >
                  <i className="bi bi-plus-lg me-2"></i>
                  Add Expense
                </button>
              )}
              {groupDetails.paymentStatus?.isPaid && (
                <span className="badge bg-success fs-6">Group Settled</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Balance Summary */}
      <BalanceSummary
        groupId={groupId}
        onGroupSettled={handleGroupSettled}
        isGroupAdmin={currentUser?.email === groupDetails.adminEmail}
        isSettled={groupDetails.paymentStatus?.isPaid}
      />

      {/* Expenses List */}
      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">📋 Expenses ({expenses.length})</h5>
        </div>
        <div className="card-body">
          {expenses.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-receipt display-1 text-muted opacity-25"></i>
              <h5 className="text-muted mt-3">No expenses yet</h5>
              <p className="text-muted">
                Add your first expense to start tracking group spending
              </p>
              {!groupDetails.paymentStatus?.isPaid && (
                <button
                  className="btn btn-primary"
                  onClick={() => setShowAddExpenseModal(true)}
                >
                  Add First Expense
                </button>
              )}
            </div>
          ) : (
            <div>
              {expenses.map((expense) => (
                <ExpenseCard
                  key={expense._id}
                  expense={expense}
                  currentUserEmail={currentUser?.email}
                  onExpenseDeleted={handleExpenseDeleted}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Expense Modal */}
      <AddExpenseModal
        show={showAddExpenseModal}
        onClose={() => setShowAddExpenseModal(false)}
        groupDetails={groupDetails}
        onExpenseAdded={handleExpenseAdded}
      />
    </div>
  );
}

export default GroupExpenses;
