import { useNavigate } from "react-router-dom";
import MapView from "../components/MapView";

export default function MapPage({
  selectedLocation,
  onChooseLocation,
  onUseLocationForPost,
  darkMode,
}) {
  const navigate = useNavigate();

  function handleUseAndNavigate() {
    if (!selectedLocation) return;
    onUseLocationForPost(selectedLocation);
    navigate("/create");
  }

  return (
    <section className="map-panel page-map-panel" aria-label="Bản đồ cộng đồng">
      <div className="map-panel-header">
        <div className="map-panel-title-group">
          <span className="map-pin-badge" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </span>
          <div>
            <h1 className="page-heading">Bản đồ cộng đồng</h1>
            <span className="map-panel-subtitle">
              TP. Hồ Chí Minh · Tìm địa điểm hoặc nhấn lên bản đồ để chọn vị trí check-in
            </span>
          </div>
        </div>
      </div>

      <MapView onLocationChange={onChooseLocation} darkMode={darkMode} />

      <div className="map-panel-footer">
        {selectedLocation ? (
          <div className="map-selected">
            <p className="map-coords-pill">
              <span className="map-coords-dot" aria-hidden="true" />
              Đã chọn: {selectedLocation.lat.toFixed(5)},{" "}
              {selectedLocation.lng.toFixed(5)}
            </p>
            <button
              type="button"
              className="btn-primary map-use-btn"
              onClick={handleUseAndNavigate}
            >
              Sử dụng vị trí này cho bài đăng
            </button>
          </div>
        ) : (
          <p className="map-hint">
            Nhấn bản đồ hoặc tìm địa điểm để chọn vị trí.
          </p>
        )}
      </div>
    </section>
  );
}
