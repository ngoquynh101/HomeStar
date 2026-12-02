// Kiểm tra lại đường dẫn này đúng với thư mục chứa rooms.json của bạn
const JSON_PATH = '../assets/data/rooms.json';

// Từ điển dịch mã tiện ích sang tiếng Việt hiển thị
const AMENITY_LABELS = {
    wifi: "Wifi tốc độ cao",
    daydunoithat: "Đầy đủ nội thất",
    khongchungchu: "Không chung chủ, giờ giấc tự do",
    baove: "An ninh, bảo vệ 24/7",
    doxe: "Chỗ để xe rộng rãi"
};

document.addEventListener("DOMContentLoaded", () => {
    // 1. Lấy ID phòng trên thanh URL (VD: product_detail.html?id=ROOM001)
    const urlParams = new URLSearchParams(window.location.search);
    const roomId = urlParams.get('id');

    // 2. Đọc dữ liệu từ file JSON
    fetch(JSON_PATH)
        .then(response => {
            if (!response.ok) throw new Error("Không thể tải file JSON");
            return response.json();
        })
        .then(data => {
            const roomsList = data.rooms || [];

            // Tìm phòng theo ID (Nếu không có ?id= trên URL, tạm lấy phòng đầu tiên để dễ test)
            const room = roomId 
                ? roomsList.find(item => item.id === roomId) 
                : roomsList[0];

            if (!room) {
                document.querySelector('.room-page').innerHTML = 
                    `<h2 style="text-align:center; padding: 50px;">Không tìm thấy thông tin phòng trọ!</h2>`;
                return;
            }

            // Đổ dữ liệu lên giao diện
            renderRoomDetails(room);
            setupGallery(room.media.images);
        })
        .catch(error => {
            console.error("Lỗi tải dữ liệu phòng:", error);
        });
});

// Hàm định dạng số thành tiền Việt (VD: 3500000 -> 3.500.000)
function formatCurrency(amount) {
    return amount.toLocaleString('vi-VN');
}

// Hàm đổ toàn bộ thông tin chữ, tiện ích, bản đồ, liên hệ
function renderRoomDetails(room) {
    // Đổi tiêu đề tab trình duyệt
    document.title = `${room.name} - Homestar`;

    // Đổi chữ "Chi tiết phòng" trên thanh điều hướng thành tên phòng
    document.getElementById('breadcrumb-title').innerText = room.name;

    // Thông tin cơ bản
    document.getElementById('room-title').innerText = room.name;
    document.getElementById('room-price').innerText = `Giá: ${formatCurrency(room.price)} đ/tháng`;
    document.getElementById('room-area').innerText = `${room.area} m²`;
    
    // Tình trạng phòng
    const statusEl = document.getElementById('room-status');
    statusEl.innerText = room.status.isAvailable ? "Còn phòng" : "Đã cho thuê";
    statusEl.style.color = room.status.isAvailable ? "#16a34a" : "#dc2626";

    // Bảng thông tin chi tiết
    document.getElementById('room-district').innerText = room.address.zone;
    document.getElementById('room-address').innerText = `${room.address.detail}, ${room.address.zone}, Hà Nội`;
    document.getElementById('room-code').innerText = `#${room.id}`;
    document.getElementById('room-posted-date').innerText = room.status.createdAt;
    document.getElementById('room-expiry-date').innerText = room.status.updatedAt;

    // Mô tả
    document.getElementById('room-description').innerHTML = `<p>${room.description}</p>`;

    // Đặc điểm & Chi phí dịch vụ
    const featuresList = document.getElementById('room-features');
    const u = room.utilities;
    const roomAmenities = room.amenities || [];
    
    // 1. Nhóm chi phí dịch vụ (Kiểm tra nếu có giá trị thì tích xanh, không có/undefined thì xám)
    const utilitiesData = [
        {
            label: "Tiền điện:",
            value: u?.electricity ? `${formatCurrency(u.electricity.price)} đ/${u.electricity.unit}` : "Chưa cập nhật",
            hasInfo: Boolean(u?.electricity?.price)
        },
        {
            label: "Tiền nước:",
            value: u?.water ? `${formatCurrency(u.water.price)} đ/${u.water.unit}` : "Chưa cập nhật",
            hasInfo: Boolean(u?.water?.price)
        },
        {
            label: "Internet:",
            value: u?.internet !== undefined ? (u.internet === 0 ? "Miễn phí" : `${formatCurrency(u.internet)} đ/tháng`) : "Chưa cập nhật",
            hasInfo: u?.internet !== undefined
        },
        {
            label: "Phí dịch vụ:",
            value: u?.serviceFee !== undefined ? (u.serviceFee === 0 ? "Miễn phí" : `${formatCurrency(u.serviceFee)} đ/tháng`) : "Chưa cập nhật",
            hasInfo: u?.serviceFee !== undefined
        }
    ];

    let featuresHTML = utilitiesData.map(item => `
        <li class="${item.hasInfo ? 'has-feature' : 'no-feature'}">
            <span><strong>${item.label}</strong> ${item.value}</span>
        </li>
    `).join('');

    // 2. Nhóm tiện ích (Duyệt tất cả mục trong từ điển AMENITY_LABELS)
    Object.entries(AMENITY_LABELS).forEach(([code, label]) => {
        const isAvailable = roomAmenities.includes(code);
        featuresHTML += `
            <li class="${isAvailable ? 'has-feature' : 'no-feature'}">
                <span>${label}</span>
            </li>
        `;
    });

    featuresList.innerHTML = featuresHTML;

    // Vị trí & Bản đồ Google Maps
    const fullAddress = `${room.address.detail}, ${room.address.zone}, Hà Nội`;
    document.getElementById('map-address-text').innerText = `Địa chỉ: ${fullAddress}`;

    if (room.location && room.location.latitude && room.location.longitude) {
        const lat = room.location.latitude;
        const lng = room.location.longitude;
        document.getElementById('map-iframe').src = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
        document.getElementById('map-direction-link').href = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    }

    // Thông tin chủ trọ (Sidebar)
    if (room.owner) {
        const ownerName = room.owner.name;
        document.getElementById('owner-name').innerText = ownerName;
        
        const words = ownerName.trim().split(" ");
        const initials = words.length > 1 
            ? words[0][0] + words[words.length - 1][0] 
            : ownerName.substring(0, 2);
        document.getElementById('owner-avatar').innerText = initials.toUpperCase();

        const phoneBtn = document.getElementById('owner-phone-btn');
        phoneBtn.innerText = `Gọi điện: ${room.owner.phone}`;
        phoneBtn.href = `tel:${room.owner.phone}`;
    }
}

// Hàm xử lý thư viện ảnh & nút bấm chuyển ảnh
function setupGallery(images) {
    if (!images || images.length === 0) return;

    let currentIndex = 0;
    const mainImg = document.getElementById('mainRoomImage');
    const counter = document.getElementById('galleryCounter');
    const thumbsContainer = document.getElementById('galleryThumbnails');
    const prevBtn = document.querySelector('.gallery-prev');
    const nextBtn = document.querySelector('.gallery-next');

    thumbsContainer.innerHTML = images.map((imgSrc, index) => `
        <button class="thumbnail ${index === 0 ? 'active' : ''}" type="button" data-index="${index}">
            <img src="${imgSrc}" alt="Ảnh phòng trọ ${index + 1}">
        </button>
    `).join('');

    const thumbButtons = thumbsContainer.querySelectorAll('.thumbnail');

    function updateGallery(index) {
        currentIndex = index;
        mainImg.src = images[currentIndex];
        counter.innerText = `${currentIndex + 1} / ${images.length}`;

        thumbButtons.forEach((btn, i) => {
            btn.classList.toggle('active', i === currentIndex);
        });
    }

    updateGallery(0);

    thumbButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => updateGallery(index));
    });

    prevBtn.addEventListener('click', () => {
        const newIndex = (currentIndex - 1 + images.length) % images.length;
        updateGallery(newIndex);
    });

    nextBtn.addEventListener('click', () => {
        const newIndex = (currentIndex + 1) % images.length;
        updateGallery(newIndex);
    });
function setupSaveButton(roomId) {
    const saveBtn = document.getElementById('savePostBtn');
    if (!saveBtn) return;

    let savedRooms = JSON.parse(localStorage.getItem('homestar_saved_rooms')) || [];

    function updateButtonUI(isSaved) {
        saveBtn.classList.toggle('saved', isSaved);
        saveBtn.title = isSaved ? 'Bỏ lưu tin' : 'Lưu tin';
    }

    updateButtonUI(savedRooms.includes(roomId));

    saveBtn.addEventListener('click', () => {
        savedRooms = JSON.parse(localStorage.getItem('homestar_saved_rooms')) || [];
        
        if (savedRooms.includes(roomId)) {
            savedRooms = savedRooms.filter(id => id !== roomId);
            updateButtonUI(false);
        } else {
            savedRooms.push(roomId);
            updateButtonUI(true);
        }

        localStorage.setItem('homestar_saved_rooms', JSON.stringify(savedRooms));
    });
}
}