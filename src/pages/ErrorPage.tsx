import React from "react";
import { useNavigate } from "react-router-dom";
import "../css/Error.css"; // centralized CSS file

const ErrorPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="error-container">
      <div className="error-card">
        <h1 className="error-title">Oops!</h1>
        <p className="error-message">
          Something went wrong or you tried to access a restricted page.
        </p>
        <button className="error-button" onClick={() => navigate("/")}>
          Go Back Home
        </button>
      </div>
    </div>
  );
};

export default ErrorPage;
