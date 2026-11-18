// KHAI BÁO CÁC BIẾN DÙNG CHO GOOGLE MAPS
let map; //lưu bản đồ Google Maps
let userMarker; //lưu dấu đánh dấu vị trí của người dùng
let searchCircle; //lưu vòng tròn bán kính tìm kiếm
let roomMarker = []; //lưu các dấu đánh dấu vị trí của các phòng    
let currentUserPosition = null; //lưu vị trí hiện tại của người dùng
// let: dùng để khai báo biến có thể thay đổi giá trị

// HÀM KHỞI TẠO BẢN ĐỒ GOOGLE MAPS
function initMap() {
    // Khởi tạo bản đồ Google Maps
   map = new google.maps.Map(
    document.getElementById("map"),
   {
    zoom: 12
   }
   );
   // Lấy vị trí hiện tại của người dùng
   const btnViTri = document.getElementById("btn-vi-tri");
   // lấy ô chọn bán kính
   const banKinh = document.getElementById("ban-kinh");
   // khi nhấn nút thì lấy vị trí người dùng
   btnViTri.addEventListener("click", getCurrentLocation);
   // Khi thay đổi bán kính thì lọc phòng
   banKinh.addEventListener("change", function() {
    // chỉ lọc phòng khi đã có vị trí người dùng
    if (currentUserPosition !== null) {
        filterNearbyRooms();
    }
   });
}


// LẤY VỊ TRÍ HIỆN TẠI CỦA NGƯỜI DÙNG

function getCurrentLocation() {

    // Lấy phần tử hiển thị thông báo
    const thongBao = document.getElementById("thong-bao-vi-tri");

    // Kiểm tra trình duyệt có hỗ trợ định vị không
    if (!navigator.geolocation) {
        thongBao.textContent = "Trình duyệt không hỗ trợ định vị.";
        return;
    }

    // Hiển thị thông báo đang lấy vị trí
    thongBao.textContent = "Đang xác định vị trí của bạn...";

    // Yêu cầu trình duyệt lấy vị trí hiện tại
    navigator.geolocation.getCurrentPosition(

        // Trường hợp lấy vị trí thành công
        function(position) {

            // Lưu tọa độ người dùng
            currentUserPosition = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };

            // Xóa dấu vị trí cũ nếu đã tồn tại
            if (userMarker) {
                userMarker.setMap(null);
            }

            // Đánh dấu vị trí người dùng trên bản đồ
            userMarker = new google.maps.Marker({
                position: currentUserPosition,
                map: map,
                title: "Vị trí của bạn"
            });

            // Di chuyển bản đồ đến vị trí người dùng
            map.setCenter(currentUserPosition);

            // Phóng to bản đồ
            map.setZoom(15);

            // Sau khi lấy vị trí thành công thì lọc phòng
            filterNearbyRooms();
        },

        // Trường hợp lấy vị trí thất bại
        function(error) {

            thongBao.textContent = "Không thể lấy vị trí hiện tại.";

            console.log(error);
        },

        // Các tùy chọn khi lấy vị trí
        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }
    );
}

