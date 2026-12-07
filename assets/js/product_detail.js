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
    const urlParams = new URLSearchParams(window.location.search);
    const roomId = urlParams.get('id');

    fetch(JSON_PATH)
        .then(response => {
            if (!response.ok) throw new Error("Không thể tải file JSON");
            return response.json();
        })
        .then(data => {
            const roomsList = data.rooms || [];

            const room = roomId 
                ? roomsList.find(item => item.id === roomId) 
                : roomsList[0];

            if (!room) {
                document.querySelector('.room-page').innerHTML = 
                    `<h2 style="text-align:center; padding: 50px;">Không tìm thấy thông tin phòng trọ!</h2>`;
                return;
            }

            renderRoomDetails(room);
            setupGallery(room.media.images);
            setupSaveButton(room.id);
            setupBookingModal(room);
        })
        .catch(error => {
            console.error("Lỗi tải dữ liệu phòng:", error);
        });
});

function formatCurrency(amount) {
    return amount.toLocaleString('vi-VN');
}

function renderRoomDetails(room) {
    document.title = `${room.name} - Homestar`;
    document.getElementById('breadcrumb-title').innerText = room.name;

    document.getElementById('room-title').innerText = room.name;
    document.getElementById('room-price').innerText = `Giá: ${formatCurrency(room.price)} đ/tháng`;
    document.getElementById('room-area').innerText = `${room.area} m²`;
    
    const statusEl = document.getElementById('room-status');
    statusEl.innerText = room.status.isAvailable ? "Còn phòng" : "Đã cho thuê";
    statusEl.style.color = room.status.isAvailable ? "#16a34a" : "#dc2626";

    document.getElementById('room-district').innerText = room.address.zone;
    document.getElementById('room-address').innerText = `${room.address.detail}, ${room.address.zone}, Hà Nội`;
    document.getElementById('room-code').innerText = `#${room.id}`;
    document.getElementById('room-posted-date').innerText = room.status.createdAt;
    document.getElementById('room-expiry-date').innerText = room.status.updatedAt;

    document.getElementById('room-description').innerHTML = `<p>${room.description}</p>`;

    const featuresList = document.getElementById('room-features');
    const u = room.utilities;
    const roomAmenities = room.amenities || [];
    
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

    Object.entries(AMENITY_LABELS).forEach(([code, label]) => {
        const isAvailable = roomAmenities.includes(code);
        featuresHTML += `
            <li class="${isAvailable ? 'has-feature' : 'no-feature'}">
                <span>${label}</span>
            </li>
        `;
    });

    featuresList.innerHTML = featuresHTML;

    const fullAddress = `${room.address.detail}, ${room.address.zone}, Hà Nội`;
    document.getElementById('map-address-text').innerText = `Địa chỉ: ${fullAddress}`;

    if (room.location && room.location.latitude && room.location.longitude) {
        const lat = room.location.latitude;
        const lng = room.location.longitude;
        document.getElementById('map-iframe').src = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
        document.getElementById('map-direction-link').href = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    }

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
} // <-- Đã đóng đúng hàm setupGallery tại đây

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

function setupBookingModal(room) {
    const openBtn = document.getElementById('openBookingBtn');
    const closeBtn = document.getElementById('closeBookingBtn');
    const modal = document.getElementById('bookingModal');
    const form = document.getElementById('bookingForm');
    const dateInput = document.getElementById('visit-date');

    if (!openBtn || !modal) return;

    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);

    openBtn.addEventListener('click', () => {
        document.getElementById('booking-room-id').value = `#${room.id}`;
        document.getElementById('booking-owner-name').value = room.owner ? room.owner.name : 'Chủ phòng trọ';
        document.getElementById('booking-owner-phone').value = room.owner ? room.owner.phone : 'Đang cập nhật';
        
        modal.classList.add('active');
    });

    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const bookingData = {
            bookingId: 'BK' + Date.now(),
            roomId: room.id,
            roomName: room.name,
            ownerName: room.owner?.name || '',
            ownerPhone: room.owner?.phone || '',
            visitorName: document.getElementById('visitor-name').value.trim(),
            visitorPhone: document.getElementById('visitor-phone').value.trim(),
            visitDate: document.getElementById('visit-date').value,
            visitTime: document.getElementById('visit-time').value,
            note: document.getElementById('visit-note').value.trim(),
            createdAt: new Date().toLocaleString('vi-VN')
        };

        const existingBookings = JSON.parse(localStorage.getItem('homestar_bookings')) || [];
        existingBookings.push(bookingData);
        localStorage.setItem('homestar_bookings', JSON.stringify(existingBookings));

        alert(`Đặt lịch xem phòng thành công!\nMã phòng: #${bookingData.roomId}\nThời gian: ${bookingData.visitTime} ngày ${bookingData.visitDate}\nChủ trọ (${bookingData.ownerName}) sẽ liên hệ lại qua số ${bookingData.visitorPhone}.`);

        document.getElementById('visitor-name').value = '';
        document.getElementById('visitor-phone').value = '';
        document.getElementById('visit-date').value = '';
        document.getElementById('visit-time').value = '';
        document.getElementById('visit-note').value = '';
        modal.classList.remove('active');
    });
}