import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Signup = () => {
    const navigate = useNavigate();

    const [roles, setRoles] = useState([])
    const [formData, setFormData] = useState({
        name: "",
        emailid: "",
        password: "",
        roleid: ""
    });

    const [apiError, setApiError] = useState("");

    const getRoles = async () => {
        try {
            const response = await fetch(`http://127.0.0.1:8000/get-roles`, {
                method: 'GET',
            })
            const data = await response.json()
            setRoles(data)
        } catch (error) {
            console.error(error.message);
        }
    }

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    useEffect(()=>{
        getRoles()
    },[])

    const loginFunction = async () => {
        try {
            const response = await fetch("http://127.0.0.1:8000/add-user", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "Signup failed");
            }

            const data = await response.json();

            sessionStorage.setItem("user_id", data.userid);
            sessionStorage.setItem("role", data.role);
            sessionStorage.setItem("isLoggedIn", "true");

            navigate("/create-meeting");

        } catch (error) {
            setApiError(error.message);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        setApiError("");
        loginFunction();
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
            <div className="w-full max-w-sm bg-white rounded-xl shadow-xl p-8">
                <h2 className="text-2xl font-bold text-center mb-6 text-blue-600">
                    Signup
                </h2>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Name
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="name"
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Email Id
                        </label>
                        <input
                            type="email"
                            name="emailid"
                            value={formData.emailid}
                            onChange={handleChange}
                            placeholder="email Id"
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Password
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="••••••••"
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Role<span className="text-red-500">*</span>
                        </label>
                        <select
                            name="roleid"
                            value={formData.roleid}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="" disabled>Select Role</option>
                            {roles.map(role => (
                                <option className="font-medium" key={role.roleid} value={role.roleid}>
                                    {role.role}
                                </option>
                            ))}
                        </select>
                    </div>

                    {apiError && (
                        <p className="text-sm text-center text-red-600">
                            {apiError}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white font-bold py-2 shadow-md rounded-xl transition mt-2"
                    >
                        Signup
                    </button>
                </form>

                <p className="text-center text-sm text-gray-600 mt-1">
                    Already have an account?{" "}
                    <span className="text-blue-600 font-medium cursor-pointer" onClick={() => { navigate('/') }}>
                        Login
                    </span>
                </p>
            </div>
        </div>
    );
};

export default Signup;