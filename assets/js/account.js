(() => {
    "use strict";

    // 1. CẤU HÌNH & HÀM DÙNG CHUNG
    const STORAGE = {
        CURRENT_USER: "homestar_current_user",
        USERS: "homestar_users",
        FAVORITES: "tenant",
        LANDLORD_ROOMS: "landlord_rooms"
    };

    const ROOMS_URL = "../assets/data/rooms.json";
    const currentUser = readJSON(STORAGE.CURRENT_USER, null);

    let allRoomData = [];
    let baseRoomIds = new Set();
    let editingRoomId = null;

    function readJSON(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch (error) {
            console.error(`Không thể đọc localStorage "${key}":`, error);
            return fallback;
        }
    }

    function writeJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Không thể lưu localStorage "${key}":`, error);
            alert("Không thể lưu dữ liệu. Vui lòng thử lại.");
            return false;
        }
    }

    function $(selector, parent = document) {
        return parent.querySelector(selector);
    }

    function $$(selector, parent = document) {
        return Array.from(parent.querySelectorAll(selector));
    }

    function escapeHTML(value = "") {
        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function formatPrice(value) {
        return `${Number(value || 0).toLocaleString("vi-VN")} VNĐ/tháng`;
    }

    function normalizeImagePath(path) {
        if (!path) return "../assets/images/common/room-default.jpg";
        if (/^(data:|https?:\/\/)/i.test(path)) return path;
        if (path.startsWith("../")) return path;
        if (path.startsWith("assets/")) return `../${path}`;
        if (path.startsWith("./assets/")) return `../${path.slice(2)}`;
        return path;
    }

    function getCurrentRole() {
        return currentUser?.role || "";
    }

    function getDashboard() {
        return getCurrentRole() === "landlord"
            ? $("#landlordDashboard")
            : $("#tenantDashboard");
    }

    function isCorrectDashboard() {
        return Boolean(getDashboard());
    }

    // 2. KHỞI TẠO TRANG
    document.addEventListener("DOMContentLoaded", initializeAccount);

    function initializeAccount() {
        const dashboard = $("#tenantDashboard, #landlordDashboard");
        if (!dashboard) return;

        if (!currentUser) {
            window.location.href = "login.html";
            return;
        }

        if (!isCorrectDashboard()) {
            window.location.href = currentUser.role === "landlord"
                ? "account_landlord.html"
                : "account_tenant.html";
            return;
        }

        renderAccountIdentity();
        setupAccountTabs();
        setupProfile();
        setupLogout();
        setupBookingModal();
        setupAppointmentDeletion();

        if (currentUser.role === "tenant") {
            initializeTenantDashboard();
        } else if (currentUser.role === "landlord") {
            initializeLandlordDashboard();
        }
    }

    function renderAccountIdentity() {
        const name = $("#accountName");
        const role = $("#accountRole");
        const greeting = $("#tenantGreeting");

        if (name) name.textContent = currentUser.name || "";

        if (role) {
            role.textContent = currentUser.role === "tenant"
                ? "Người tìm phòng"
                : "Chủ trọ";
        }

        if (greeting) greeting.textContent = currentUser.name || "";

        if (currentUser.avatar) {
            $$(".sidebar-user .user-avatar img, .profile-avatar img").forEach(img => {
                img.src = normalizeImagePath(currentUser.avatar);
            });
        }
    }

    // 3. MENU TAB TÀI KHOẢN
    function setupAccountTabs() {
        const menuLinks = $$(".account-menu a");
        const sections = $$(".account-section");

        if (!menuLinks.length || !sections.length) return;

        function activateSection(section) {
            if (!section) return;

            sections.forEach(item => {
                item.classList.toggle("active", item === section);
            });

            menuLinks.forEach(link => {
                link.classList.toggle(
                    "active",
                    link.getAttribute("href") === `#${section.id}`
                );
            });

            if (window.location.hash !== `#${section.id}`) {
                history.replaceState(null, "", `#${section.id}`);
            }
        }

        const initialSection = window.location.hash
            ? $(window.location.hash)
            : null;

        const defaultSection = $(menuLinks[0].getAttribute("href"));

        activateSection(
            initialSection?.classList.contains("account-section")
                ? initialSection
                : defaultSection
        );

        $$(".account-menu a, .dashboard-block .section-header a[href^='#']")
            .forEach(link => {
                link.addEventListener("click", event => {
                    const href = link.getAttribute("href");

                    if (!href?.startsWith("#")) return;

                    const target = $(href);

                    if (!target?.classList.contains("account-section")) return;

                    event.preventDefault();
                    activateSection(target);
                });
            });
    }

    // 4. TÀI KHOẢN NGƯỜI TÌM PHÒNG - YÊU THÍCH
    function getFavorites() {
        const favorites = readJSON(STORAGE.FAVORITES, []);

        return Array.isArray(favorites)
            ? favorites.map(String)
            : [];
    }

    function saveFavorites(favorites) {
        writeJSON(
            STORAGE.FAVORITES,
            [...new Set(favorites.map(String))]
        );
    }

    async function initializeTenantDashboard() {
        await loadRoomData();
        initAppointmentsData();
        renderAppointmentsUI();

        renderTenantFavorites();
        updateFavoriteCount();
        updateAppointmentCount();
        applyDeletedAppointments();
        renderDynamicAppointments();
    }

    async function loadRoomData() {
        try {
            const response = await fetch(ROOMS_URL);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            allRoomData = Array.isArray(data.rooms)
                ? data.rooms
                : [];

        } catch (error) {
            console.error("Không tải được rooms.json:", error);
            allRoomData = [];
        }
    }


    function createFavoriteCard(room) {
        const image = normalizeImagePath(room.media?.images?.[0]);
        const address = [room.address?.detail, room.address?.zone].filter(Boolean).join(", ");
        const liked = getFavorites().includes(String(room.id));

        // Đổi sang dùng class .card-wrap, .card-link, .card giống hệt trang chủ
        return `
        <div class="card-wrap">
            <a href="product_detail.html?id=${encodeURIComponent(room.id)}" class="card-link">
                <article class="card">
                    <img src="${escapeHTML(image)}" alt="${escapeHTML(room.name || "Phòng trọ")}" loading="lazy">
                    <div class="card-body">
                        <h3 class="card-title">${escapeHTML(room.name || "Phòng cho thuê")}</h3>
                        <p class="card-text">Địa chỉ: ${escapeHTML(address)}</p>
                        <p class="card-text">
                            Giá: <b>${formatPrice(room.price)}</b> 
                            Diện tích: <b>${escapeHTML(room.area || 0)}m²</b>
                        </p>
                    </div>
                </article>
            </a>
            <button type="button"
                    class="fav-btn ${liked ? "active" : ""}"
                    data-id="${escapeHTML(room.id)}"
                    aria-label="Bỏ yêu thích"
                    aria-pressed="${liked}">
                <i class="fa-solid fa-heart"></i>
            </button>
        </div>
        `;
    }


    function renderTenantFavorites() {
        const favoriteIds = getFavorites();

        const favoriteRooms = favoriteIds
            .map(id => allRoomData.find(room => String(room.id) === id))
            .filter(Boolean);

        const overview = $("#tenantFavoriteList");
        const fullList = $("#tenantFavoriteOverview");

        const emptyMessage = `
            <p class="empty-message">
                Bạn chưa có phòng yêu thích nào.
            </p>
        `;

        const html = favoriteRooms.length
            ? favoriteRooms.map(createFavoriteCard).join("")
            : emptyMessage;

        if (overview) {
            overview.innerHTML = favoriteRooms.length
                ? favoriteRooms.slice(0, 3)
                    .map(createFavoriteCard)
                    .join("")
                : emptyMessage;
        }

        if (fullList) {
            fullList.innerHTML = html;
        }
    }

    function updateFavoriteCount() {
        if (currentUser?.role !== "tenant") return;

        const count = getFavorites().length;

        const strong = $(
            "#tenant-overview .dashboard-statistics .stat-card:first-child strong"
        );

        if (strong) {
            strong.textContent = count;
        }
    }

    function setupFavoriteRemoval() {
        document.addEventListener("click", event => {
            const button = event.target.closest(".fav-btn");
            if (!button) return;

            const id = String(button.dataset.id || "");
            if (!id) return;

            const favorites = getFavorites();

            saveFavorites(
                favorites.filter(item => item !== id)
            );

            renderTenantFavorites();
            updateFavoriteCount();
        });
    }

    // ====================================================
    // 5. LỊCH HẸN - DÙNG CHUNG CHO HAI VAI TRÒ
    // ====================================================

    function getDeletedAppointmentKey() {
        return `homestar_deleted_appointments_${getCurrentRole()}`;
    }

    function getDeletedAppointmentIds() {
        const ids = readJSON(getDeletedAppointmentKey(), []);
        return Array.isArray(ids) ? ids.map(String) : [];
    }

    // ⚡ Hàm mới: Vẽ lịch hẹn từ LocalStorage nối tiếp HTML cứng
    function renderDynamicAppointments() {
        const role = getCurrentRole();
        if (!role || !currentUser) return;

        const sectionId = role === "tenant" ? "#tenant-appointments" : "#landlord-appointments";
        const container = $(`${sectionId} .appointment-list`);
        if (!container) return;

        const allBookings = readJSON("homestar_bookings", []);
        const deletedIds = new Set(getDeletedAppointmentIds());

        // Lọc lịch hẹn theo tài khoản
        const myBookings = allBookings.filter(booking => {
            if (role === "tenant") {
                // So sánh ID hoặc Email (chính xác hơn so sánh tên)
                return String(booking.tenantId) === String(currentUser.id) ||
                    booking.tenantEmail === currentUser.email;
            }
            if (role === "landlord") {
                // So sánh tên chủ trọ (dữ liệu tĩnh trong file JSON)
                return booking.ownerName === currentUser.name ||
                    booking.ownerName === "Nguyễn Văn A";
            }
            return false;
        });

        if (myBookings.length === 0) return;

        // Lấy danh sách ID đang có sẵn trên HTML cứng để tránh vẽ trùng
        const existingIds = new Set(
            $$(`${sectionId} .appointment-card[data-id]`).map(card => card.getAttribute("data-id"))
        );

        let html = '';
        myBookings.forEach(booking => {
            if (deletedIds.has(String(booking.bookingId))) return;
            if (existingIds.has(String(booking.bookingId))) return;

            const dateParts = booking.visitDate.split("-");
            const dateObj = new Date(booking.visitDate);

            // Mảng tên thứ trong tuần
            const daysOfWeek = ["Chủ Nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
            const dayName = daysOfWeek[dateObj.getDay()];

            // Format ngày: "Thứ X, DD/MM/YYYY"
            const formattedDate = `${dayName}, ${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`;

            const actionBtn = role === "landlord"
                ? `<button class="btn-action btn-edit" onclick="openAppointmentModal('${booking.bookingId}', 'landlord')">Chi tiết</button>`
                : `<button class="btn-action btn-edit" onclick="openAppointmentModal('${booking.bookingId}', 'tenant')">Sửa</button>`;

            html += `
                <div class="appointment-card" data-id="${booking.bookingId}">
                    <div>
                        <strong>${formattedDate} - ${booking.visitTime}</strong>
                        <p>${booking.visitorName}</p>
                        <span>Xem phòng tại ${booking.roomName || '...'}</span>
                    </div>
                    <div class="appointment-actions">
                        <span class="status upcoming">Sắp diễn ra</span>
                        ${actionBtn}
                        <button class="btn-action btn-delete" onclick="confirmDeleteAppointment('${booking.bookingId}')">Xóa</button>
                    </div>
                </div>
            `;
        });

        if (html !== '') {
            container.insertAdjacentHTML('beforeend', html);
            updateAppointmentCount();
        }
    }

    function applyDeletedAppointments() {
        const deletedIds = new Set(getDeletedAppointmentIds());
        $$(".appointment-card[data-id]").forEach(card => {
            if (deletedIds.has(String(card.dataset.id))) {
                card.remove();
            }
        });
        updateAppointmentCount();
    }

    function setupAppointmentDeletion() {
        document.addEventListener("click", event => {
            const button = event.target.closest(".btn-delete");
            if (!button || !button.hasAttribute("onclick")) return;
        });
        window.confirmDeleteAppointment = confirmDeleteAppointment;
    }

    function confirmDeleteAppointment(id) {
        if (!confirm("Bạn có chắc chắn muốn hủy lịch hẹn này không?")) return;

        const appointmentId = String(id);
        const deletedIds = new Set(getDeletedAppointmentIds());
        deletedIds.add(appointmentId);
        writeJSON(getDeletedAppointmentKey(), [...deletedIds]);

        $$(`.appointment-card[data-id="${CSS.escape(appointmentId)}"]`).forEach(card => {
            card.style.opacity = "0";
            card.style.transition = "opacity 0.2s ease";
            window.setTimeout(() => card.remove(), 200);
        });

        window.setTimeout(updateAppointmentCount, 220);
    }

    function updateAppointmentCount() {
        if (!currentUser) return;
        const sectionId = currentUser.role === "tenant" ? "#tenant-appointments" : "#landlord-appointments";
        const stat = currentUser.role === "tenant"
            ? $("#tenant-overview .dashboard-statistics .stat-card:nth-child(2) strong")
            : null;
        if (!stat) return;

        const ids = new Set(
            $$(`${sectionId} .appointment-card[data-id]`).map(card => String(card.dataset.id))
        );
        stat.textContent = ids.size;
    }

    // 6. THÔNG TIN CÁ NHÂN - DÙNG CHUNG CHO HAI VAI TRÒ
    function setupProfile() {
        if (!currentUser) return;

        if (currentUser.role === "tenant") {
            setupTenantProfile();
        } else {
            setupLandlordProfile();
        }
    }

    function setupTenantProfile() {
        const key = `tenantProfile_${currentUser.id}`;
        const saved = readJSON(key, {}) || {};

        const fields = {
            name: $("#tenantName"),
            email: $("#tenantEmail"),
            phone: $("#tenantPhone"),
            address: $("#tenantAddress"),
            dob: $("#tenantDob")
        };

        if (fields.name) fields.name.value = saved.name ?? currentUser.name ?? "";
        if (fields.email) fields.email.value = saved.email ?? currentUser.email ?? "";
        if (fields.phone) fields.phone.value = saved.phone ?? "";
        if (fields.address) fields.address.value = saved.address ?? "";
        if (fields.dob) fields.dob.value = saved.dob ?? "";

        const button = $("#saveTenantBtn");
        if (!button) return;

        button.addEventListener("click", event => {
            event.preventDefault();

            const profile = {
                name: fields.name?.value.trim() || "",
                email: fields.email?.value.trim() || "",
                phone: fields.phone?.value.trim() || "",
                address: fields.address?.value.trim() || "",
                dob: fields.dob?.value || ""
            };

            if (!profile.name || !profile.email) {
                alert("Vui lòng nhập họ tên và email.");
                return;
            }

            if (!writeJSON(key, profile)) return;

            updateUserIdentity(profile);
            alert("Đã lưu thay đổi thông tin Người tìm phòng!");
        });
    }

    function setupLandlordProfile() {
        const key = `landlordProfile_${currentUser.id}`;
        const saved = readJSON(key, {}) || {};

        const fields = {
            name: $("#profName"),
            email: $("#profEmail"),
            phone: $("#profPhone"),
            address: $("#profAddress"),
            bio: $("#profBio")
        };

        if (fields.name) fields.name.value = saved.name ?? currentUser.name ?? "";
        if (fields.email) fields.email.value = saved.email ?? currentUser.email ?? "";
        if (fields.phone) fields.phone.value = saved.phone ?? "";
        if (fields.address) fields.address.value = saved.address ?? "";
        if (fields.bio) fields.bio.value = saved.bio ?? "";

        const button = $("#saveProfileBtn");
        if (!button) return;

        button.addEventListener("click", event => {
            event.preventDefault();

            const profile = {
                name: fields.name?.value.trim() || "",
                email: fields.email?.value.trim() || "",
                phone: fields.phone?.value.trim() || "",
                address: fields.address?.value.trim() || "",
                bio: fields.bio?.value.trim() || ""
            };

            if (!profile.name || !profile.email) {
                alert("Vui lòng nhập họ tên và email.");
                return;
            }

            if (!writeJSON(key, profile)) return;

            updateUserIdentity(profile);
            alert("Đã lưu thay đổi thông tin Chủ trọ!");
        });
    }

    function updateUserIdentity(profile) {
        // Cập nhật tên/email ở phiên hiện tại và danh sách người dùng.
        const updatedCurrentUser = {
            ...readJSON(STORAGE.CURRENT_USER, currentUser),
            name: profile.name,
            email: profile.email
        };

        writeJSON(STORAGE.CURRENT_USER, updatedCurrentUser);

        const users = readJSON(STORAGE.USERS, []);

        if (Array.isArray(users)) {
            const index = users.findIndex(user =>
                String(user.id) === String(currentUser.id)
            );

            if (index !== -1) {
                users[index] = {
                    ...users[index],
                    name: profile.name,
                    email: profile.email
                };

                writeJSON(STORAGE.USERS, users);
            }
        }

        const accountName = $("#accountName");
        const greeting = $("#tenantGreeting");

        if (accountName) accountName.textContent = profile.name;
        if (greeting) greeting.textContent = profile.name;
    }

    // 7. ĐĂNG XUẤT
    function setupLogout() {
        const buttons = [
            $("#logoutBtn"),
            $("#logoutTenantBtn")
        ].filter(Boolean);

        buttons.forEach(button => {
            // account_landlord.html đã gọi logout() bằng onclick inline.
            // Tránh gắn thêm listener gây hiện confirm hai lần.
            if (button.hasAttribute("onclick")) return;

            button.addEventListener("click", event => {
                event.preventDefault();
                logout();
            });
        });

        // Trang Chủ trọ đang có onclick="logout()" trong HTML.
        window.logout = logout;
    }

    function logout() {
        if (!confirm("Bạn có chắc chắn muốn đăng xuất không?")) return;

        localStorage.removeItem("homestar_deleted_appointments_landlord");
        localStorage.removeItem("homestar_deleted_appointments_tenant");
        localStorage.removeItem("homestar_deleted_rooms");

        localStorage.removeItem(STORAGE.CURRENT_USER);
        window.location.href = "../index.html";
    }

    // 8. CHỦ TRỌ - TẢI VÀ QUẢN LÝ PHÒNG
    async function initializeLandlordDashboard() {
        setupPostRoomForm();
        setupPostRoomPopup();
        initAppointmentsData();
        renderAppointmentsUI();
        applyDeletedAppointments();
        await loadLandlordData();
        renderDynamicAppointments();
    }

    async function loadLandlordData() {
        if (currentUser?.role !== "landlord" || !$("#landlordDashboard")) return;

        try {
            const response = await fetch(ROOMS_URL);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();
            const baseRooms = Array.isArray(data.rooms) ? data.rooms : [];

            baseRoomIds = new Set(
                baseRooms.map(room => String(room.id))
            );

            const deletedRoomIds = new Set(
                readJSON("homestar_deleted_rooms", []).map(String)
            );

            const localRooms = readJSON(STORAGE.LANDLORD_ROOMS, []);

            // Phòng tự đăng được gộp theo ID, ưu tiên dữ liệu LocalStorage.
            const roomMap = new Map();

            baseRooms.forEach(room => {
                roomMap.set(String(room.id), room);
            });

            (Array.isArray(localRooms) ? localRooms : []).forEach(room => {
                roomMap.set(String(room.id), room);
            });

            allRoomData = Array.from(roomMap.values());

            const myRooms = allRoomData.filter(room => {
                if (deletedRoomIds.has(String(room.id))) return false;

                const ownerEmail = room.owner?.email;
                const ownerId = String(room.owner?.ownerId || "");

                return ownerEmail === currentUser.email ||
                    ownerId === String(currentUser.id) ||
                    (
                        ownerId === "OWNER001" &&
                        currentUser.email === "nguyenvana@gmail.com"
                    );
            });

            updateLandlordRoomStats(myRooms);
            renderManagementRooms(myRooms);

            renderOverviewRooms(
                myRooms.filter(room => room.status?.isAvailable)
            );

        } catch (error) {
            console.error("Lỗi tải dữ liệu phòng:", error);

            const management = $("#managementRoomList");

            if (management) {
                management.innerHTML = `
                    <p class="empty-message">
                        Không thể tải danh sách phòng.
                        Vui lòng thử tải lại trang.
                    </p>
                `;
            }
        }
    }

    function updateLandlordRoomStats(rooms) {
        const stats = $$("#landlord-overview .dashboard-statistics .stat-card strong");

        const availableCount = rooms.filter(
            room => room.status?.isAvailable
        ).length;

        if (stats[0]) stats[0].textContent = rooms.length;
        if (stats[1]) stats[1].textContent = availableCount;
    }

    function createLandlordRoomCard(room, management = false) {
        const id = String(room.id);
        const image = normalizeImagePath(room.media?.images?.[0]);

        const address = [
            room.address?.detail,
            room.address?.zone
        ].filter(Boolean).join(", ");

        const price = formatPrice(room.price);

        const statusClass = room.status?.isAvailable
            ? "available"
            : "rented";

        const statusText = room.status?.isAvailable
            ? "Đang trống"
            : "Đã cho thuê";

        // Nếu là trang Quản lý phòng (giữ nguyên giao diện ngang như bạn muốn)
        if (management) {
            return `
                <div class="management-room" data-id="${escapeHTML(id)}">
                    <a href="product_detail.html?id=${encodeURIComponent(id)}" class="management-room-link">
                        <div class="management-room-image">
                            <img src="${escapeHTML(image)}" alt="${escapeHTML(room.name || "Phòng trọ")}">
                        </div>
                        <div class="management-room-info">
                            <h3>${escapeHTML(room.name || "Phòng cho thuê")}</h3>
                            <p>Địa chỉ: ${escapeHTML(address)}</p>
                            <p>Giá: <b>${price}</b> Diện tích: <b>${escapeHTML(room.area || 0)}m²</b></p>
                            <span class="status ${statusClass}">${statusText}</span>
                        </div>
                    </a>
                    <div class="management-actions">
                        <button type="button" onclick="toggleRoomStatus('${escapeHTML(id)}')">
                            ${room.status?.isAvailable ? 'Đã cho thuê' : 'Còn trống'}
                        </button>
                        <button type="button" onclick="openEditRoom('${escapeHTML(id)}')">Sửa</button>
                        <button type="button" onclick="confirmDelete('${escapeHTML(id)}')">Xóa</button>
                    </div>
                </div>
            `;
        }

        // Nếu là trang Tổng quan (Chuyển sang dùng class của trang chủ để ảnh và chữ to lên)
        return `
            <div class="card-wrap">
                <a href="product_detail.html?id=${encodeURIComponent(id)}" class="card-link">
                    <article class="card">
                        <img src="${escapeHTML(image)}" alt="${escapeHTML(room.name || "Phòng trọ")}" loading="lazy">
                        <div class="card-body">
                            <h3 class="card-title">${escapeHTML(room.name || "Phòng cho thuê")}</h3>
                            <p class="card-text">Địa chỉ: ${escapeHTML(address)}</p>
                            <p class="card-text">
                                Giá: <b>${price}</b> Diện tích: <b>${escapeHTML(room.area || 0)}m²</b>
                            </p>
                        </div>
                    </article>
                </a>
            </div>
        `;
    }

    function renderManagementRooms(rooms) {
        const container = $("#managementRoomList");
        if (!container) return;

        container.innerHTML = rooms.length
            ? rooms.map(room => createLandlordRoomCard(room, true)).join("")
            : '<p class="empty-message">Bạn chưa có phòng nào.</p>';
    }

    function renderOverviewRooms(rooms) {
        const container = $("#overviewRoomList");
        if (!container) return;

        container.innerHTML = rooms.length
            ? rooms.slice(0, 3)
                .map(room => createLandlordRoomCard(room, false))
                .join("")
            : '<p class="empty-message">Hiện không có phòng trống nào.</p>';
    }

    // 9. POPUP ĐĂNG PHÒNG & FORM 3 BƯỚC
    function setupPostRoomPopup() {
        const openButton = $("#openPostRoomBtn");
        const closeButton = $("#closePostRoomBtn");
        const popup = $("#post-room-section");
        const form = $("#postRoomForm");

        if (!popup) return;

        if (openButton) {
            openButton.addEventListener("click", () => {
                editingRoomId = null;
                window.currentEditingRoomId = null;

                form?.reset();

                const title = $(".post-room-header h1");

                if (title) {
                    title.textContent = "Đăng phòng cho thuê";
                }

                resetPostRoomSteps();

                const preview = $("#normalImagePreview");
                const preview360 = $("#image360Preview");

                if (preview) preview.innerHTML = "";
                if (preview360) preview360.innerHTML = "";

                popup.classList.add("active");
            });
        }

        if (closeButton) {
            closeButton.addEventListener("click", closePostRoomPopup);
        }

        popup.addEventListener("click", event => {
            if (event.target === popup) {
                closePostRoomPopup();
            }
        });
    }

    function closePostRoomPopup() {
        const popup = $("#post-room-section");
        const form = $("#postRoomForm");

        popup?.classList.remove("active");
        form?.reset();

        editingRoomId = null;
        window.currentEditingRoomId = null;

        const preview = $("#normalImagePreview");
        const preview360 = $("#image360Preview");

        if (preview) preview.innerHTML = "";
        if (preview360) preview360.innerHTML = "";

        resetPostRoomSteps();
    }

    function resetPostRoomSteps() {
        ["#poststep1", "#postStep2", "#postStep3"].forEach(
            (selector, index) => {
                const element = $(selector);

                if (element) {
                    element.classList.toggle("active", index === 0);
                }
            }
        );

        $$(".post-step").forEach((step, index) => {
            step.classList.toggle("active", index === 0);
        });
    }

    function updateProgressBar(activeStep) {
        $$(".post-step").forEach(step => {
            step.classList.toggle(
                "active",
                Number(step.dataset.step) === activeStep
            );
        });
    }

    function showPostRoomStep(stepNumber) {
        const selectors = [
            "#poststep1",
            "#postStep2",
            "#postStep3"
        ];

        selectors.forEach((selector, index) => {
            const element = $(selector);

            if (element) {
                element.classList.toggle(
                    "active",
                    index + 1 === stepNumber
                );
            }
        });

        updateProgressBar(stepNumber);
    }

    function setupPostRoomForm() {
        const form = $("#postRoomForm");
        if (!form) return;

        // Chuyển bước 1 -> 2.
        $("#nextStep1")?.addEventListener("click", () => {
            const title = $("#roomTitle")?.value.trim();
            const description = $("#roomDescription")?.value.trim();
            const address = $("#roomAddress")?.value.trim();
            const price = $("#roomPrice")?.value.trim();

            const waterType = $('input[name="waterType"]:checked')?.value;

            const waterPrice = waterType === "fixed"
                ? $("#waterFixedPrice")?.value.trim()
                : $("#waterPrice")?.value.trim();

            if (!title || !description || !address || !price || !waterPrice) {
                alert("Vui lòng điền đầy đủ các thông tin có dấu *!");
                return;
            }

            showPostRoomStep(2);
        });

        $("#prevStep2")?.addEventListener(
            "click",
            () => showPostRoomStep(1)
        );

        $("#nextStep2")?.addEventListener(
            "click",
            () => showPostRoomStep(3)
        );

        $("#prevStep3")?.addEventListener(
            "click",
            () => showPostRoomStep(2)
        );

        // Cách tính tiền nước.
        const waterPerUnit = $('input[name="waterType"][value="per_unit"]');
        const waterFixed = $('input[name="waterType"][value="fixed"]');

        function toggleWaterPrice() {
            const fixedSelected = Boolean(waterFixed?.checked);

            const perUnitGroup = $("#waterPerUnitGroup");
            const fixedGroup = $("#waterFixedGroup");

            if (perUnitGroup) {
                perUnitGroup.style.display = fixedSelected ? "none" : "block";
            }

            if (fixedGroup) {
                fixedGroup.style.display = fixedSelected ? "block" : "none";
            }
        }

        waterPerUnit?.addEventListener("change", toggleWaterPrice);
        waterFixed?.addEventListener("change", toggleWaterPrice);

        // Xem trước ảnh phòng.
        const imageInput = $("#roomImages");
        const imagePreview = $("#normalImagePreview");

        imageInput?.addEventListener("change", event => {
            if (!imagePreview) return;

            imagePreview.innerHTML = "";

            Array.from(event.target.files || []).forEach(file => {
                if (!file.type.startsWith("image/")) return;

                const reader = new FileReader();

                reader.onload = loadEvent => {
                    const image = document.createElement("img");

                    image.src = loadEvent.target.result;
                    image.alt = file.name;

                    image.style.cssText = `
                        width:100px;
                        height:100px;
                        object-fit:cover;
                        border-radius:8px;
                        margin:5px;
                        border:1px solid #ccc;
                    `;

                    imagePreview.appendChild(image);
                };

                reader.readAsDataURL(file);
            });
        });

        form.addEventListener("submit", event => {
            event.preventDefault();
            saveRoomFromForm();
        });
    }
    async function saveRoomFromForm() {
        const waterType = $('input[name="waterType"]:checked')?.value || "per_unit";

        const existingRoom = allRoomData.find(room =>
            String(room.id) === String(editingRoomId)
        );

        const previewImage = $("#normalImagePreview img");

        const imagePath = previewImage?.src ||
            existingRoom?.media?.images?.[0] ||
            "../assets/images/common/room-default.jpg";

        const room = {
            ...(existingRoom || {}),

            id: editingRoomId || `ROOM_${Date.now()}`,

            name: $("#roomTitle")?.value.trim() || "",
            description: $("#roomDescription")?.value.trim() || "",

            address: {
                detail: $("#roomAddress")?.value.trim() || "",
                zone: existingRoom?.address?.zone || "Hà Nội"
            },

            area: Number($("#roomArea")?.value || 0),
            price: Number($("#roomPrice")?.value || 0),

            utilities: {
                ...(existingRoom?.utilities || {}),

                electricity: {
                    price: Number($("#electricityPrice")?.value || 0)
                },

                internet: Number($("#internetFee")?.value || 0),
                serviceFee: Number($("#serviceFee")?.value || 0),

                water: {
                    type: waterType,
                    price: Number(
                        waterType === "fixed"
                            ? $("#waterFixedPrice")?.value || 0
                            : $("#waterPrice")?.value || 0
                    )
                }
            },

            status: {
                ...(existingRoom?.status || {}),
                isAvailable: existingRoom?.status?.isAvailable ?? true
            },

            media: {
                ...(existingRoom?.media || {}),
                images: [imagePath]
            },

            owner: {
                ...(existingRoom?.owner || {}),
                ownerId: currentUser.id,
                email: currentUser.email
            }
        };

        const localRooms = readJSON(STORAGE.LANDLORD_ROOMS, []);

        const index = localRooms.findIndex(item =>
            String(item.id) === String(room.id)
        );

        if (index >= 0) {
            localRooms[index] = room;
        } else {
            localRooms.push(room);
        }

        if (!writeJSON(STORAGE.LANDLORD_ROOMS, localRooms)) return;

        alert(editingRoomId
            ? "Đã cập nhật thông tin phòng thành công!"
            : "Đã đăng phòng mới thành công!");

        closePostRoomPopup();
        await loadLandlordData();
    }

    // 10. SỬA, XÓA, LỌC PHÒNG
    async function openEditRoom(roomId) {
        const room = allRoomData.find(item =>
            String(item.id) === String(roomId)
        );

        if (!room) {
            alert("Không tìm thấy thông tin phòng!");
            return;
        }

        const popup = $("#post-room-section");
        if (!popup) return;

        editingRoomId = String(roomId);
        window.currentEditingRoomId = editingRoomId;

        const form = $("#postRoomForm");
        form?.reset();

        const title = $(".post-room-header h1");

        if (title) {
            title.textContent = "Sửa thông tin phòng";
        }

        $("#roomTitle").value = room.name || "";
        $("#roomDescription").value = room.description || "";
        $("#roomAddress").value = room.address?.detail || "";
        $("#roomArea").value = room.area ?? "";
        $("#roomPrice").value = room.price ?? "";

        $("#electricityPrice").value =
            room.utilities?.electricity?.price ?? "";

        $("#internetFee").value =
            room.utilities?.internet ?? 0;

        $("#serviceFee").value =
            room.utilities?.serviceFee ?? 0;

        const waterType = room.utilities?.water?.type || "per_unit";
        const waterPrice = room.utilities?.water?.price ?? "";

        const fixedRadio = $('input[name="waterType"][value="fixed"]');
        const perUnitRadio = $('input[name="waterType"][value="per_unit"]');

        if (fixedRadio) {
            fixedRadio.checked = waterType === "fixed";
        }

        if (perUnitRadio) {
            perUnitRadio.checked = waterType !== "fixed";
        }

        if (waterType === "fixed") {
            $("#waterFixedPrice").value = waterPrice;
        } else {
            $("#waterPrice").value = waterPrice;
        }

        const preview = $("#normalImagePreview");

        if (preview) {
            preview.innerHTML = "";

            const imagePath = room.media?.images?.[0];

            if (imagePath) {
                const image = document.createElement("img");

                image.src = normalizeImagePath(imagePath);
                image.alt = room.name || "Ảnh phòng";

                image.style.cssText = `
                    width:100px;
                    height:100px;
                    object-fit:cover;
                    border-radius:8px;
                    margin:5px;
                    border:1px solid #ccc;
                `;

                preview.appendChild(image);
            }
        }

        const fixedGroup = $("#waterFixedGroup");
        const perUnitGroup = $("#waterPerUnitGroup");

        if (fixedGroup) {
            fixedGroup.style.display =
                waterType === "fixed" ? "block" : "none";
        }

        if (perUnitGroup) {
            perUnitGroup.style.display =
                waterType === "fixed" ? "none" : "block";
        }

        resetPostRoomSteps();
        popup.classList.add("active");
    }

    function confirmDelete(roomId) {
        if (!confirm("Bạn có chắc chắn muốn xóa phòng này không?")) {
            return;
        }

        const id = String(roomId);

        const localRooms = readJSON(STORAGE.LANDLORD_ROOMS, [])
            .filter(room => String(room.id) !== id);

        writeJSON(STORAGE.LANDLORD_ROOMS, localRooms);

        // rooms.json là file tĩnh nên lưu ID bị xóa
        // để ẩn phòng mẫu sau khi tải lại.
        if (baseRoomIds.has(id)) {
            const deletedIds = new Set(
                readJSON("homestar_deleted_rooms", []).map(String)
            );

            deletedIds.add(id);

            writeJSON("homestar_deleted_rooms", [...deletedIds]);
        }

        loadLandlordData();
    }

    function filterRooms(status, button) {
        $$(".management-room").forEach(roomElement => {
            const statusElement = $(".status", roomElement);

            const isAvailable =
                statusElement?.classList.contains("available");

            const isRented =
                statusElement?.classList.contains("rented");

            const visible =
                status === "all" ||
                (status === "available" && isAvailable) ||
                (status === "rented" && isRented);

            roomElement.style.display = visible ? "" : "none";
        });

        if (button?.parentElement) {
            $$("button", button.parentElement).forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");
        }
    }

    // 11. POPUP ĐẶT LỊCH
    function setupBookingModal() {
        const modal = $("#bookingModal");
        const closeButton = $("#closeBookingBtn");

        closeButton?.addEventListener("click", () => {
            modal?.classList.remove("active");
        });

        modal?.addEventListener("click", event => {
            if (event.target === modal) {
                modal.classList.remove("active");
            }
        });
    }

    // 11.5. XỬ LÝ POPUP CHI TIẾT / SỬA LỊCH HẸN (DÙNG CHUNG)
    let currentEditingAppointmentId = null;

    // 1. Hàm khởi tạo dữ liệu ban đầu (Lấy từ HTML cứng lưu vào LocalStorage)
    function initAppointmentsData() {
        const STORAGE_KEY = `homestar_appointments_${getCurrentRole()}`;
        let savedData = readJSON(STORAGE_KEY, null);

        // Nếu chưa có dữ liệu trong LocalStorage, ta quét HTML cứng để lưu lại
        if (!savedData) {
            savedData = [];
            const cards = $$(`#${getCurrentRole()}-appointments .appointment-card`);

            cards.forEach(card => {
                const id = card.getAttribute("data-id");
                if (!id) return;

                const strongEl = $("strong", card);
                const pEl = $("p", card);
                const spanEl = $("span", card);

                savedData.push({
                    id: id,
                    dateTimeText: strongEl ? strongEl.innerText : "",
                    name: pEl ? pEl.innerText : "",
                    note: spanEl ? spanEl.innerText : ""
                });
            });

            if (savedData.length > 0) {
                writeJSON(STORAGE_KEY, savedData);
            }
        }
        return savedData;
    }

    // 2. Hàm render dữ liệu ra bên ngoài giao diện (Ghi đè HTML cứng)
    function renderAppointmentsUI() {
        const STORAGE_KEY = `homestar_appointments_${getCurrentRole()}`;
        let savedData = readJSON(STORAGE_KEY, []);

        // Xóa các thẻ HTML cứng hiện tại đi
        const listContainer = $(`#${getCurrentRole()}-appointments .appointment-list`);
        if (!listContainer) return;
        listContainer.innerHTML = ""; // Xóa sạch

        // Render lại từ LocalStorage
        savedData.forEach(app => {
            const role = getCurrentRole();
            const actionButton = role === "landlord"
                ? `<button class="btn-action btn-edit" onclick="openAppointmentModal('${app.id}', 'landlord')">Chi tiết</button>`
                : `<button class="btn-action btn-edit" onclick="openAppointmentModal('${app.id}', 'tenant')">Sửa</button>`;

            listContainer.innerHTML += `
                <div class="appointment-card" data-id="${app.id}">
                    <div>
                        <strong>${app.dateTimeText}</strong>
                        <p>${app.name}</p>
                        <span>${app.note}</span>
                    </div>
                    <div class="appointment-actions">
                        <span class="status upcoming">Sắp diễn ra</span>
                        ${actionButton}
                        <button class="btn-action btn-delete" onclick="confirmDeleteAppointment('${app.id}')">Xóa</button>
                    </div>
                </div>
            `;
        });
    }

    // 3. Mở Popup
    window.openAppointmentModal = function (id, role) {
        // 1. Tìm dữ liệu trong mảng lịch hẹn động (homestar_bookings)
        const allBookings = readJSON("homestar_bookings", []);
        let appData = allBookings.find(item => String(item.bookingId) === String(id));

        // 2. Nếu không thấy, thử tìm trong lịch hẹn cứng (cách cũ)
        if (!appData) {
            const savedData = readJSON(`homestar_appointments_${getCurrentRole()}`, []);
            appData = savedData.find(item => String(item.id) === String(id));
        }

        if (!appData) return;

        // 3. Parse ngày giờ
        let dateVal = "";
        let timeVal = "";
        try {
            if (appData.visitDate) {
                dateVal = appData.visitDate; // Định dạng YYYY-MM-DD
                timeVal = appData.visitTime;
            } else if (appData.dateTimeText) {
                // Nếu là lịch cứng, cắt chuỗi
                const parts = appData.dateTimeText.split(" - ");
                if (parts.length === 2) {
                    timeVal = parts[1].trim();
                    const datePart = parts[0].split(", ")[1];
                    const [d, m, y] = datePart.split("/");
                    dateVal = `${y}-${m}-${d}`;
                }
            }
        } catch (e) { console.log("Lỗi parse ngày giờ", e); }

        // 4. Điền dữ liệu vào Popup
        const modal = $("#bookingModal");
        if (!modal) return;

        $("#booking-room-id").value = "#" + id;
        $("#booking-owner-name").value = appData.ownerName || appData.name || "";
        $("#booking-owner-phone").value = appData.ownerPhone || "Ẩn";

        $("#visitor-name").value = appData.visitorName || appData.name || "";
        $("#visitor-phone").value = appData.visitorPhone || "09xxx";
        $("#visit-date").value = dateVal;
        $("#visit-time").value = timeVal;
        $("#visit-note").value = appData.note || appData.note || "";

        // 5. Phân quyền
        const inputs = ["visitor-name", "visitor-phone", "visit-date", "visit-time", "visit-note"];
        inputs.forEach(inputId => {
            const input = $("#" + inputId);
            if (input) {
                if (role === 'landlord') {
                    input.setAttribute("readonly", true);
                } else {
                    input.removeAttribute("readonly");
                }
            }
        });

        // 6. Đổi nút Submit
        const submitBtn = $(".submit-booking-btn");
        if (submitBtn) {
            if (role === 'landlord') {
                submitBtn.innerText = "Đóng";
                submitBtn.type = "button";
                submitBtn.onclick = () => modal.classList.remove("active");
            } else {
                submitBtn.innerText = "Lưu thay đổi";
                submitBtn.type = "submit";
                submitBtn.onclick = null;
            }
        }

        currentEditingAppointmentId = id;
        modal.classList.add("active");
    };

    // 4. Xử lý Lưu thay đổi (Dành cho Người thuê)
    const bookingForm = $("#bookingForm");
    if (bookingForm) {
        bookingForm.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!currentEditingAppointmentId) return;

            const STORAGE_KEY = `homestar_appointments_${getCurrentRole()}`;
            let savedData = readJSON(STORAGE_KEY, []);

            const newName = $("#visitor-name").value;
            const newDate = $("#visit-date").value;
            const newTime = $("#visit-time").value;
            const newNote = $("#visit-note").value;

            const index = savedData.findIndex(item => String(item.id) === String(currentEditingAppointmentId));

            if (index !== -1) {
                let finalDateTime = savedData[index].dateTimeText; // Lấy chuỗi cũ (VD: "Thứ 6, 12/12/2026 - 09:00")

                // Nếu người dùng có đổi ngày hoặc giờ
                if (newDate || newTime) {
                    // Tách lấy chữ "Thứ X" (nếu có)
                    let dayOfWeek = "Thứ ...,";
                    if (finalDateTime.includes("Thứ")) {
                        dayOfWeek = finalDateTime.split(",")[0].trim() + ",";
                    }

                    // Format lại ngày (từ YYYY-MM-DD sang DD/MM/YYYY)
                    let displayDate = "";
                    if (newDate) {
                        const [y, m, d] = newDate.split("-");
                        displayDate = `${d}/${m}/${y}`;
                    } else {
                        // Nếu không đổi ngày, giữ nguyên ngày cũ
                        const parts = finalDateTime.split(",");
                        if (parts.length > 1) {
                            displayDate = parts[1].split("-")[0].trim();
                        }
                    }

                    // Format lại giờ
                    let displayTime = newTime || finalDateTime.split("-")[1].trim();

                    // Ghép lại thành chuỗi mới
                    finalDateTime = `${dayOfWeek} ${displayDate} - ${displayTime}`;
                }

                // Cập nhật lại dữ liệu
                savedData[index].name = newName;
                savedData[index].note = newNote;
                savedData[index].dateTimeText = finalDateTime;

                // Lưu và render lại
                writeJSON(STORAGE_KEY, savedData);
                renderAppointmentsUI();

                $("#bookingModal").classList.remove("active");
                alert("Đã cập nhật lịch hẹn thành công!");
            }
        });
    }

    // THAY ĐỔI TRẠNG THÁI PHÒNG TRỌ
    function toggleRoomStatus(roomId) {
        let localRooms = readJSON(STORAGE.LANDLORD_ROOMS, []);
        const roomIndex = localRooms.findIndex(r => String(r.id) === String(roomId));

        if (roomIndex !== -1) {
            // 1. Nếu là phòng tự đăng (đã có trong LocalStorage)
            localRooms[roomIndex].status.isAvailable = !localRooms[roomIndex].status.isAvailable;
            writeJSON(STORAGE.LANDLORD_ROOMS, localRooms);
            loadLandlordData();
        } else {
            // 2. Nếu là phòng từ file JSON (chưa có trong LocalStorage)
            // Ta cần tìm phòng đó trong allRooms (đã được fetch từ JSON) và lưu bản sao vào LocalStorage
            const roomToCopy = allRoomData.find(r => String(r.id) === String(roomId));

            if (roomToCopy) {
                // Đảo ngược trạng thái của bản sao
                roomToCopy.status = roomToCopy.status || {};
                roomToCopy.status.isAvailable = !roomToCopy.status.isAvailable;

                // Thêm bản sao này vào LocalStorage
                localRooms.push(roomToCopy);
                writeJSON(STORAGE.LANDLORD_ROOMS, localRooms);

                loadLandlordData();
            } else {
                alert("Không tìm thấy thông tin phòng để đổi trạng thái!");
            }
        }
    }

    // 12. CÔNG KHAI HÀM ĐƯỢC GỌI TỪ HTML INLINE
    window.loadLandlordData = loadLandlordData;
    window.renderTenantFavorites = renderTenantFavorites;
    window.updateFavoriteCount = updateFavoriteCount;
    window.updateAppointmentCount = updateAppointmentCount;
    window.confirmDeleteAppointment = confirmDeleteAppointment;
    window.openEditRoom = openEditRoom;
    window.confirmDelete = confirmDelete;
    window.filterRooms = filterRooms;
    window.toggleRoomStatus = toggleRoomStatus;
    window.logout = logout;

    // Đăng ký xử lý nút bỏ yêu thích sau khi DOM sẵn sàng.
    document.addEventListener("DOMContentLoaded", setupFavoriteRemoval);

})();