import { useState } from "react";
import axios from "axios";
import { serverEndpoint } from "../config/appConfig";
import { useNavigate, Link } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${serverEndpoint}/auth/register`, formData);
      navigate("/login");
    } catch (err) {
      setError("Something went wrong");
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">

          <div className="card shadow-lg border-0 rounded-4">
            <div className="card-body p-5">

              {/* Heading */}
              <div className="text-center mb-4">
                <h2 className="fw-bold">
                  Create <span className="text-primary">Account</span>
                </h2>
                <p className="text-muted small">
                  Register to start managing your expenses
                </p>
              </div>

              {/* Error */}
              {error && (
                <div className="alert alert-danger py-2 small">
                  {error}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit}>

                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary">
                    Name
                  </label>
                  <input
                    className="form-control form-control-lg rounded-3"
                    type="text"
                    name="name"
                    placeholder="Your name"
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary">
                    Email
                  </label>
                  <input
                    className="form-control form-control-lg rounded-3"
                    type="email"
                    name="email"
                    placeholder="name@example.com"
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-bold text-secondary">
                    Password
                  </label>
                  <input
                    className="form-control form-control-lg rounded-3"
                    type="password"
                    name="password"
                    placeholder="Enter password"
                    onChange={handleChange}
                  />
                </div>

                <button className="btn btn-primary w-100 rounded-pill fw-bold">
                  Register
                </button>

              </form>

              {/* Login Link */}
              <div className="text-center mt-4">
                <p className="small text-muted mb-0">
                  Already have an account?{" "}
                  <Link to="/login" className="fw-bold text-primary">
                    Login
                  </Link>
                </p>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Register;