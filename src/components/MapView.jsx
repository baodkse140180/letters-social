import { useEffect, useRef } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "mapbox-gl/dist/mapbox-gl.css";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";

const HCM = [106.7009, 10.7769]; // [longitude, latitude]
const STYLE_LIGHT = "mapbox://styles/mapbox/streets-v12";
const STYLE_DARK = "mapbox://styles/mapbox/dark-v11";

function MapView({ onLocationChange, darkMode = false }) {
  // useRef lưu DOM container, đối tượng map và marker (không gây re-render)
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const initialDarkRef = useRef(darkMode);
  const token = import.meta.env.VITE_MAPBOX_TOKEN;

  // Luôn giữ callback mới nhất mà không phải tạo lại bản đồ
  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  // Khởi tạo bản đồ một lần; cleanup gỡ bản đồ khi ẩn Component
  useEffect(() => {
    if (!token || !containerRef.current) return;

    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: initialDarkRef.current ? STYLE_DARK : STYLE_LIGHT,
      center: HCM,
      zoom: 11,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl());

    const marker = new mapboxgl.Marker({ color: "#e63946" })
      .setLngLat(HCM)
      .addTo(map);
    markerRef.current = marker;

    // Geocoder đặt SAU khi marker đã được tạo
    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: "Tìm địa điểm...",
      language: "vi",
      countries: "vn",
      proximity: { longitude: HCM[0], latitude: HCM[1] },
    });
    map.addControl(geocoder, "top-left");
    geocoder.on("result", (event) => {
      const [lng, lat] = event.result.center;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat });
    });

    // Click bản đồ: di chuyển Marker và gửi tọa độ lên App
    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat });
    }
    map.on("click", selectPoint);

    return () => {
      map.off("click", selectPoint);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [token]);

  // Đồng bộ giao diện bản đồ sáng / tối mượt mà không cần hủy map
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setStyle(darkMode ? STYLE_DARK : STYLE_LIGHT);
  }, [darkMode]);

  if (!token) {
    return (
      <p role="alert" className="map-alert">
        Chưa cấu hình VITE_MAPBOX_TOKEN.
      </p>
    );
  }
  return (
    <div
      ref={containerRef}
      className="map-container"
      aria-label="Bản đồ chọn vị trí"
    />
  );
}

export default MapView;
