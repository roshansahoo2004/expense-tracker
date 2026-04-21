import { useState, useEffect } from "react";
import axios from "axios";
import { serverEndpoint } from "../config/appConfig";

function BalanceSummary({ groupId, onGroupSettled, isGroupAdmin, isSettled }) {
  const [balanceData, setBalanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [settling, setSettling] = useState(false);

  const fetchBalance = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${serverEndpoint}/expenses/group/${groupId}/balance`,
        { withCredentials: true },
      );
      setBalanceData(response.data);
    } catch (error) {
      console.error("Error fetching balance:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (groupId) {
      fetchBalance();
    }
  }, [groupId]);

  const handleSettleGroup = async () => {
    if (
      !window.confirm(
        "Are you sure you want to settle this group? This action cannot be undone.",
      )
    ) {
      return;
    }

    setSettling(true);
    try {
      const response = await axios.post(
        `${serverEndpoint}/expenses/group/${groupId}/settle`,
        {},
        { withCredentials: true },
      );

      if (response.status === 200) {
        alert("Group settled successfully!");
        onGroupSettled();
        fetchBalance(); // Refresh balance data
      }
    } catch (error) {
      console.error("Error settling group:", error);
      alert(error.response?.data?.message || "Error settling group");
    } finally {
      setSettling(false);
    }
  };

  const calculateSimplifiedDebts = (balances) => {
    // Convert balances to creditors and debtors
    const creditors = [];
    const debtors = [];

    Object.entries(balances).forEach(([email, balance]) => {
      if (balance > 0.01) {
        // They are owed money
        creditors.push({ email, amount: balance });
      } else if (balance < -0.01) {
        // They owe money
        debtors.push({ email, amount: Math.abs(balance) });
      }
    });

    // Sort to prioritize larger amounts
    creditors.sort((a, b) => b.amount - a.amount);
    debtors.sort((a, b) => b.amount - a.amount);

    const transactions = [];
    let creditorIndex = 0;
    let debtorIndex = 0;

    while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
      const creditor = creditors[creditorIndex];
      const debtor = debtors[debtorIndex];

      const transferAmount = Math.min(creditor.amount, debtor.amount);

      transactions.push({
        from: debtor.email,
        to: creditor.email,
        amount: transferAmount,
      });

      creditor.amount -= transferAmount;
      debtor.amount -= transferAmount;

      if (creditor.amount === 0) creditorIndex++;
      if (debtor.amount === 0) debtorIndex++;
    }

    return transactions;
  };

  if (loading) {
    return (
      <div className="card mb-4">
        <div className="card-body text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading balance summary...</p>
        </div>
      </div>
    );
  }

  if (!balanceData || !balanceData.balances) {
    return (
      <div className="card mb-4">
        <div className="card-body text-center">
          <p className="text-muted">No expense data available</p>
        </div>
      </div>
    );
  }

  const { balances } = balanceData;
  const hasNonZeroBalances = Object.values(balances).some(
    (balance) => Math.abs(balance) > 0.01,
  );
  const simplifiedTransactions = hasNonZeroBalances
    ? calculateSimplifiedDebts(balances)
    : [];

  return (
    <div className="card mb-4">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">💰 Balance Summary</h5>
        {isGroupAdmin && hasNonZeroBalances && !isSettled && (
          <button
            className="btn btn-success btn-sm"
            onClick={handleSettleGroup}
            disabled={settling}
          >
            {settling ? "Settling..." : "Settle Group"}
          </button>
        )}
      </div>
      <div className="card-body">
        {isSettled && (
          <div className="alert alert-success mb-3">
            <i className="bi bi-check-circle me-2"></i>
            This group has been settled. All balances are cleared.
          </div>
        )}

        {!hasNonZeroBalances ? (
          <div className="text-center text-muted">
            <i className="bi bi-check-circle display-4 text-success"></i>
            <p className="mt-2">All settled up! Everyone's balance is zero.</p>
          </div>
        ) : (
          <>
            <div className="row mb-4">
              <div className="col-12">
                <h6>Individual Balances:</h6>
                <div className="row">
                  {Object.entries(balances).map(([email, balance]) => (
                    <div key={email} className="col-md-6 mb-2">
                      <div
                        className={`card ${balance > 0.01 ? "border-success" : balance < -0.01 ? "border-danger" : "border-secondary"}`}
                      >
                        <div className="card-body py-2">
                          <div className="d-flex justify-content-between align-items-center">
                            <span className="text-truncate">{email}</span>
                            <span
                              className={`fw-bold ${balance > 0.01 ? "text-success" : balance < -0.01 ? "text-danger" : "text-muted"}`}
                            >
                              {balance > 0.01 ? "+" : ""}₹{balance.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {simplifiedTransactions.length > 0 && (
              <div>
                <h6>💸 Suggested Settlements:</h6>
                <div className="list-group">
                  {simplifiedTransactions.map((transaction, index) => (
                    <div key={index} className="list-group-item">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <span className="text-truncate me-2">
                            {transaction.from}
                          </span>
                          <i className="bi bi-arrow-right mx-2 text-muted"></i>
                          <span className="text-truncate">
                            {transaction.to}
                          </span>
                        </div>
                        <span className="fw-bold text-primary">
                          ₹{transaction.amount.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default BalanceSummary;
