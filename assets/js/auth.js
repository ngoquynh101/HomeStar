
// DANH SÁCH TÀI KHOẢN DEMO
const demoAccounts = [
    {
        id: 1,
        name: "Nguyễn Thảo",
        email: "nguyenthao@gmail.com",
        password: "123456",
        role: "tenant",
        avatar: "../assets/images/avatar/avatar-user.jpg",
        favorites: [],
        appointments: [],
        contacts: []
    },
    {
        id: 2,
        name: "Nguyễn Văn A",
        email: "nguyenvana@gmail.com",
        password: "123456",
        role: "landlord",
        avatar: "../assets/images/avatar/avatar-chutro.webp",
        rooms: [],
        appointments: [],
        contacts: []
    }
];

// Khởi tạo tài khoản demo, không ghi đè tài khoản đã đăng ký
function initializeDemoAccounts() {
    let users = JSON.parse(localStorage.getItem("homestar_users")) || [];

    demoAccounts.forEach(demoUser => {
        const exists = users.some(user => user.email === demoUser.email);

        if (!exists) {
            users.push(demoUser);
        }
    });

    localStorage.setItem("homestar_users", JSON.stringify(users));
}

initializeDemoAccounts();


// --- XỬ LÝ ĐĂNG NHẬP ---
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const messageEl = document.getElementById("loginMessage");

        const users = JSON.parse(localStorage.getItem("homestar_users")) || [];

        const user = users.find(
            u => u.email === email && u.password === password
        );

        if (user) {
            // Chỉ lưu thông tin cần thiết cho phiên đăng nhập
            const currentUser = {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar
            };

            // Lưu bằng key dùng chung của HomeStar
            localStorage.setItem(
                "homestar_current_user",
                JSON.stringify(currentUser)
            );

            messageEl.textContent = "Đăng nhập thành công! Đang chuyển hướng...";
            messageEl.style.color = "green";

            setTimeout(() => {
                if (user.role === "landlord") {
                    window.location.href = "account_landlord.html";
                } else {
                    window.location.href = "account_tenant.html";
                }
            }, 1000);

        } else {
            messageEl.textContent = "Email hoặc mật khẩu không đúng!";
            messageEl.style.color = "red";
        }
    });
}


// --- XỬ LÝ ĐĂNG KÝ ---
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("registerConfirmPassword").value;
        const selectedRole = document.querySelector('input[name="role"]:checked');
        const messageEl = document.getElementById("registerMessage");

        if (!selectedRole) {
            messageEl.textContent = "Vui lòng chọn vai trò!";
            messageEl.style.color = "red";
            return;
        }

        const role = selectedRole.value;

        if (password !== confirmPassword) {
            messageEl.textContent = "Mật khẩu xác nhận không khớp!";
            messageEl.style.color = "red";
            return;
        }

        const users = JSON.parse(localStorage.getItem("homestar_users")) || [];

        if (users.some(u => u.email === email)) {
            messageEl.textContent = "Email này đã được đăng ký!";
            messageEl.style.color = "red";
            return;
        }

        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            password: password,
            role: role,
            avatar: role === "landlord"
                ? "../assets/images/avatar/avatar-chutro.webp"
                : "../assets/images/avatar/avatar-user.jpg",
            favorites: [],
            appointments: [],
            contacts: []
        };

        users.push(newUser);

        localStorage.setItem("homestar_users", JSON.stringify(users));

        messageEl.textContent = "Đăng ký thành công! Vui lòng đăng nhập.";
        messageEl.style.color = "green";

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);
    });
}

// ĐĂNG NHẬP VÀO THÌ HIỂN THỊ TÊN TÀI KHOẢN TRÊN HEADER
document.addEventListener("DOMContentLoaded", function () {
    const currentUser = JSON.parse(
        localStorage.getItem("homestar_current_user")
    );

    const guestItems = document.querySelectorAll(".guest");
    const userItems = document.querySelectorAll(".user");
    const accountName = document.getElementById("headerAccountName");

    if (currentUser) {
        // Đã đăng nhập
        guestItems.forEach(item => {
            item.style.display = "none";
        });

        userItems.forEach(item => {
            item.style.display = "";
        });

        if (accountName) {
            accountName.textContent = currentUser.name;
        }
    } else {
        // Chưa đăng nhập
        guestItems.forEach(item => {
            item.style.display = "";
        });

        userItems.forEach(item => {
            item.style.display = "none";
        });
    }
});