
import React, { useEffect, useRef } from 'react';
import { LocationPoint, Buddy } from '../types';

declare const L: any;

interface MapProps {
  currentLocation: LocationPoint | null;
  history: LocationPoint[];
  trackedBuddies: Buddy[];
  focusLocation?: { latitude: number; longitude: number } | null;
}

const MapView: React.FC<MapProps> = ({ currentLocation, history, trackedBuddies, focusLocation }) => {
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const userMarkerRef = useRef<any>(null);
  const polylineRef = useRef<any>(null);
  const buddyMarkersRef = useRef<Map<string, any>>(new Map());

  useEffect(() => {
    if (mapContainerRef.current && !mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current).setView([0, 0], 2);
      
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
      }).addTo(mapRef.current);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Handle focusLocation changes
  useEffect(() => {
    if (mapRef.current && focusLocation) {
      mapRef.current.setView([focusLocation.latitude, focusLocation.longitude], 16, {
        animate: true,
        duration: 1.5
      });
    }
  }, [focusLocation]);

  useEffect(() => {
    if (!mapRef.current || !currentLocation) return;

    const { latitude, longitude } = currentLocation;
    const latLng = [latitude, longitude];

    if (!userMarkerRef.current) {
      mapRef.current.setView(latLng, 15);
    }

    if (!userMarkerRef.current) {
      const customIcon = L.divIcon({
        className: 'user-location-marker',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });
      userMarkerRef.current = L.marker(latLng, { icon: customIcon }).addTo(mapRef.current);
    } else {
      userMarkerRef.current.setLatLng(latLng);
    }

    const pathCoords = history.map(p => [p.latitude, p.longitude]);
    if (!polylineRef.current) {
      polylineRef.current = L.polyline(pathCoords, {
        color: '#3b82f6',
        weight: 4,
        opacity: 0.4,
        dashArray: '8, 8'
      }).addTo(mapRef.current);
    } else {
      polylineRef.current.setLatLngs(pathCoords);
    }
  }, [currentLocation, history]);

  useEffect(() => {
    if (!mapRef.current) return;

    const currentIds = new Set(trackedBuddies.map(b => b.id));
    buddyMarkersRef.current.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        mapRef.current.removeLayer(marker);
        buddyMarkersRef.current.delete(id);
      }
    });

    trackedBuddies.forEach(buddy => {
      const latLng = [buddy.location.latitude, buddy.location.longitude];
      const isPhone = buddy.type === 'phone';
      const themeColor = isPhone ? '#10b981' : '#9333ea';

      if (buddyMarkersRef.current.has(buddy.id)) {
        buddyMarkersRef.current.get(buddy.id).setLatLng(latLng);
      } else {
        const buddyIcon = L.divIcon({
          className: 'buddy-location-marker',
          html: `<div class="relative w-4 h-4 rounded-full shadow-lg border-2 border-white" style="background: ${themeColor}">
                  <div class="absolute -top-10 left-1/2 -translate-x-1/2 text-white text-[10px] px-2 py-0.5 rounded whitespace-nowrap font-bold shadow-md" style="background: ${themeColor}">
                    ${isPhone ? '📶 ' : '📧 '}${buddy.name.split(' ')[0]}
                  </div>
                  <div class="absolute inset-0 rounded-full animate-ping opacity-75" style="background: ${themeColor}"></div>
                </div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        });
        const marker = L.marker(latLng, { icon: buddyIcon }).addTo(mapRef.current);
        buddyMarkersRef.current.set(buddy.id, marker);
      }
    });
  }, [trackedBuddies]);

  return <div ref={mapContainerRef} className="h-full w-full" />;
};

export default MapView;
