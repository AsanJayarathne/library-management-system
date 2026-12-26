import React, { useState, useEffect } from "react";
import axios from "axios";
import StudentFormModal from "../../components/StudentFormModal";

const API_BASE_URL = "http://localhost:8080/api/students";

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    studentId: "",
    fullName: "",
    department: "",
    phone: "",
    isActive: true,
  });

  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [copied, setCopied] = useState(false);

  const fetchStudents = async (search = "") => {
    try {
      setLoading(true);
      const url = search
        ? `${API_BASE_URL}?search=${encodeURIComponent(search)}`
        : API_BASE_URL;
      const response = await axios.get(url);
      setStudents(response.data);
      setError("");
    } catch (err) {
      setError("Failed to load students. Make sure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    fetchStudents(value);
  };

  const filteredStudents = students.filter((student) => {
    const q = searchQuery.toLowerCase();
    return (
      student.studentId?.toLowerCase().includes(q) ||
      student.fullName?.toLowerCase().includes(q) ||
      student.department?.toLowerCase().includes(q)
    );
  });

  const openAddModal = () => {
    setEditingStudent(null);
    setFormData({
      username: "",
      email: "",
      studentId: "",
      fullName: "",
      department: "",
      phone: "",
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setFormData({
      username: student.username,
      email: student.email,
      studentId: student.studentId,
      fullName: student.fullName,
      department: student.department,
      phone: student.phone,
      isActive: student.isActive,
    });
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const studentIdRegex = /^UWU\/[A-Z]{2,4}\/[0-9]{2}\/(?!000)[0-9]{3}$/;
    const emailRegex = /^[a-z]{2,4}[0-9]{2}(00[1-9]|0[1-9][0-9]|100)@std\.uwu\.ac\.lk$/;
    const phoneRegex = /^0[0-9]{9}$/;

    if (!studentIdRegex.test(formData.studentId.trim().toUpperCase())) {
      alert("Invalid Student ID.");
      return;
    }

    if (!emailRegex.test(formData.email.trim().toLowerCase())) {
      alert("Invalid university email address.");
      return;
    }

    if (!phoneRegex.test(formData.phone.trim())) {
      alert("Invalid phone number.");
      return;
    }

    const cleanedData = {
      ...formData,
      studentId: formData.studentId.trim().toUpperCase(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
    };

    try {
      if (editingStudent) {
        await axios.put(`${API_BASE_URL}/${editingStudent.id}`, cleanedData);
        setIsModalOpen(false);
        fetchStudents(searchQuery);
      } else {
        const response = await axios.post(API_BASE_URL, cleanedData);
        setIsModalOpen(false);
        setCreatedCredentials({
          username: response.data.username,
          temporaryPassword: response.data.temporaryPassword,
          fullName: response.data.fullName,
        });
        setCopied(false);
        fetchStudents(searchQuery);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Error saving student details. Please check your inputs.");
    }
  };

  const handleToggleStatus = async (student) => {
    try {
      const updatedPayload = {
        username: student.username,
        email: student.email,
        studentId: student.studentId,
        fullName: student.fullName,
        department: student.department,
        phone: student.phone,
        isActive: !student.isActive,
      };
      await axios.put(`${API_BASE_URL}/${student.id}`, updatedPayload);
      fetchStudents(searchQuery);
    } catch (err) {
      alert("Failed to update account status.");
    }
  };

  const handleCopyCredentials = () => {
    if (!createdCredentials) return;
    const text = `Username: ${createdCredentials.username}\nTemporary Password: ${createdCredentials.temporaryPassword}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
  };
    return (
    <div>
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
        <div className="w-full sm:w-96">
          <input
            type="text"
            placeholder="Search by Student ID, name, or department..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#6941c6]"
          />
        </div>

        <button
          onClick={openAddModal}
          className="w-full sm:w-auto bg-[#6941c6] hover:bg-[#53389e] text-white text-sm font-medium px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
        >
          <span>+ Add Student</span>
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
          {error}
        </div>
      )}

      <div className="hidden md:block bg-white rounded-xl border border-gray-200 shadow-xs overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <th className="py-3.5 px-4">Student ID</th>
              <th className="py-3.5 px-4">Full Name</th>
              <th className="py-3.5 px-4">Department</th>
              <th className="py-3.5 px-4">Email</th>
              <th className="py-3.5 px-4">Phone</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Account</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {loading ? (
              <tr>
                <td colSpan="7" className="py-8 text-center text-gray-400">
                  Loading students...
                </td>
              </tr>
            ) : filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-8 text-center text-gray-400">
                  No student records found.
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 transition">
                  <td className="py-4 px-4 font-medium text-gray-800 whitespace-nowrap">
                    {student.studentId}
                  </td>
                  <td className="py-4 px-4 text-gray-700">
                    {student.fullName}
                  </td>
                  <td className="py-4 px-4 text-gray-600">
                    {student.department}
                  </td>
                  <td className="py-4 px-4 text-gray-600 break-all">
                    {student.email}
                  </td>
                  <td className="py-4 px-4 text-gray-600 whitespace-nowrap">
                    {student.phone}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    {student.isActive ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                        Inactive
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(student)}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 cursor-pointer"
                      >
                        Edit
                      </button>
                      {student.isActive ? (
                        <button
                          onClick={() => handleToggleStatus(student)}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 cursor-pointer"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          onClick={() => handleToggleStatus(student)}
                          className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#6941c6] text-white hover:bg-[#53389e] cursor-pointer"
                        >
                          Activate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
            <div className="md:hidden space-y-3">
        {loading ? (
          <div className="bg-white p-6 rounded-xl border border-gray-200 text-center text-sm text-gray-400">
            Loading students...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="bg-white p-6 rounded-xl border border-gray-200 text-center text-sm text-gray-400">
            No student records found.
          </div>
        ) : (
          filteredStudents.map((student) => (
            <div key={student.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-3 text-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-900">{student.fullName}</p>
                  <p className="text-xs text-[#6941c6] font-medium mt-0.5">{student.studentId}</p>
                </div>
                {student.isActive ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Active
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                    Inactive
                  </span>
                )}
              </div>

              <div className="text-xs text-gray-600 space-y-1 border-t border-gray-100 pt-2.5">
                <p><span className="font-medium text-gray-700">Department:</span> {student.department}</p>
                <p className="break-all"><span className="font-medium text-gray-700">Email:</span> {student.email}</p>
                <p><span className="font-medium text-gray-700">Phone:</span> {student.phone}</p>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-2.5">
                <button
                  onClick={() => openEditModal(student)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Edit
                </button>
                {student.isActive ? (
                  <button
                    onClick={() => handleToggleStatus(student)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 cursor-pointer"
                  >
                    Deactivate
                  </button>
                ) : (
                  <button
                    onClick={() => handleToggleStatus(student)}
                    className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#6941c6] text-white hover:bg-[#53389e] cursor-pointer"
                  >
                    Activate
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <StudentFormModal
        isOpen={isModalOpen}
        editingStudent={editingStudent}
        formData={formData}
        onChange={handleInputChange}
        onSubmit={handleSubmit}
        onClose={() => setIsModalOpen(false)}
      />

      {createdCredentials && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Student Account Created</h3>
            <p className="text-sm text-gray-600 mb-4">
              Share these temporary login credentials with <strong>{createdCredentials.fullName}</strong>. They will be asked to change the password on first login.
            </p>
            <div className="bg-gray-50 p-3.5 rounded-lg border border-gray-200 space-y-1 text-sm mb-5">
              <p>
                <span className="text-gray-500">Username:</span>{" "}
                <span className="font-semibold text-gray-900">{createdCredentials.username}</span>
              </p>
              <p>
                <span className="text-gray-500">Temp Password:</span>{" "}
                <span className="font-semibold text-[#6941c6]">{createdCredentials.temporaryPassword}</span>
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={handleCopyCredentials}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 text-sm font-medium cursor-pointer"
              >
                {copied ? "Copied!" : "Copy Credentials"}
              </button>
              <button
                onClick={() => setCreatedCredentials(null)}
                className="px-4 py-2 rounded-lg bg-[#6941c6] text-white hover:bg-[#53389e] text-sm font-medium cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManagement;


