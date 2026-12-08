const form = document.querySelector(".contact-form form");
const phoneInput = document.getElementById("sdt");
const phoneError = document.querySelector(".error-msg");

const phonePattern = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
const ERROR_TEXT = "Số điện thoại không hợp lệ. Ví dụ: 0912345678 hoặc +84912345678";

function showError(message) {
  phoneError.textContent = message;
}

function clearError() {
  phoneError.textContent = "";
}

// Lọc ngay khi gõ: chỉ giữ chữ số và dấu +, và xóa lỗi khi người dùng sửa
phoneInput.addEventListener("input", () => {
  phoneInput.value = phoneInput.value.replace(/[^\d+]/g, "");
  clearError();
});
// Kiểm tra khi bấm gửi
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const phone = phoneInput.value;

  // Ô không bắt buộc: chỉ kiểm tra khi có nhập
  if (phone !== "" && !phonePattern.test(phone)) {
    showError(ERROR_TEXT);
    phoneInput.focus();
    return;
  }
  alert("Cảm ơn bạn! Chúng tôi sẽ phản hồi sớm nhất.");
  form.reset();
});