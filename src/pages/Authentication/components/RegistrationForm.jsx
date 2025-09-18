import { useState } from "react";
import Button from "@components/Button";
import { Link, useNavigate } from "react-router-dom";
import { useRegisterMutation } from "@app/services/auth.service";
import { toast } from "react-toastify";

function RegistrationForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState({});
  const [register, { isLoading }] = useRegisterMutation();

  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log(`Input change: ${name} = ${value}`);
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    setErrors(newErrors);
    console.log("Validation result:", newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Form submission attempted:", formData);

    if (!validateForm()) {
      console.warn("Form validation failed.");
      return;
    }

    try {
      const { confirmPassword, ...userData } = formData;
      console.log("Sending registration data:", userData);

      const result = await register(userData).unwrap();
      console.log("Registration successful response:", result);

      // ✅ Auto-login after registration
      if (result?.token) {
        localStorage.setItem("token", result.token);
        localStorage.setItem("userInfo", JSON.stringify(result.user));
        toast.success("Account created successfully!");
        console.log("Token saved. Redirecting to dashboard...");
        navigate("/dashboard"); // redirect to dashboard
      }

    } catch (err) {
      console.error("Registration error:", err);
      let errorMessage = "Registration failed. Please try again.";

      if (err.status === "FETCH_ERROR") {
        errorMessage =
          "Unable to connect to the server. Please check your connection.";
      } else if (err.data) {
        if (err.data.message) {
          errorMessage = err.data.message;
        } else if (err.data.errors) {
          const errorList = Object.values(err.data.errors).flat();
          errorMessage = errorList.join(" ");
        }
      }

      toast.error(errorMessage);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-8 w-full p-8 lg:p-0"
    >
      <div className="flex flex-col gap-4">
        <p className="text-4xl font-medium">Create an account</p>
        <p className="font-medium">Enter your details below</p>
      </div>

      <div className="flex flex-col gap-4">
        {["name", "email", "password", "confirmPassword"].map((field) => (
          <div key={field}>
            <input
              type={field.includes("password") ? "password" : "text"}
              name={field}
              placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
              value={formData[field]}
              onChange={handleChange}
              className={`p-2 text-sm border-b-2 w-full ${
                errors[field] ? "border-red-500" : "border-gray-400"
              }`}
            />
            {errors[field] && (
              <p className="text-red-500 text-xs mt-1">{errors[field]}</p>
            )}
          </div>
        ))}

        <div className="flex flex-col gap-4 mt-4">
          <Button
            type="submit"
            text={isLoading ? "Creating Account..." : "Create Account"}
            variant="primary"
            width="w-full"
            disabled={isLoading}
          />
          <Button
            type="button"
            text="Sign Up With Google"
            variant="secondary"
            width="w-full"
            disabled={isLoading}
          />
        </div>

        <p className="font-light text-center mt-4">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-normal text-blue-600 hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </form>
  );
}

export default RegistrationForm;
