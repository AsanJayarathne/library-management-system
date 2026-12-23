import React from "react";

const StudentFormModal = ({
  isOpen,
  editingStudent,
  formData,
  onChange,
  onSubmit,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {editingStudent ? "Update Student Details" : "Add New Student"}
        </h3>
        <form onSubmit={onSubmit} className="space-y-3 text-sm">
          <div>
            <p className="text-gray-700 font-medium mb-1">Student ID</p>
            <input
              type="text"
              name="studentId"
              required
              placeholder="e.g., UWU/CST/21/001"
              value={formData.studentId}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#6941c6]"
            />
          </div>

          <div>
            <p className="text-gray-700 font-medium mb-1">Full Name</p>
            <input
              type="text"
              name="fullName"
              required
              placeholder="Enter full name"
              value={formData.fullName}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#6941c6]"
            />
          </div>

          {!editingStudent && (
            <div>
              <p className="text-gray-700 font-medium mb-1">Username</p>
              <input
                type="text"
                name="username"
                required
                placeholder="Login username"
                value={formData.username}
                onChange={onChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#6941c6]"
              />
            </div>
          )}

          <div>
            <p className="text-gray-700 font-medium mb-1">Email</p>
            <input
              type="email"
              name="email"
              required
              placeholder="University email address"
              value={formData.email}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#6941c6]"
            />
          </div>

          <div>
            <p className="text-gray-700 font-medium mb-1">Department</p>
            <input
              type="text"
              name="department"
              required
              placeholder="e.g., Computer Science"
              value={formData.department}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#6941c6]"
            />
          </div>

          <div>
            <p className="text-gray-700 font-medium mb-1">Phone</p>
            <input
              type="text"
              name="phone"
              required
              placeholder="e.g., 0771234567"
              value={formData.phone}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#6941c6]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#6941c6] text-white hover:bg-[#53389e] cursor-pointer"
            >
              {editingStudent ? "Save Changes" : "Create Account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentFormModal;
