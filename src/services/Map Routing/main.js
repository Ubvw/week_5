// Leaflet map setup
const map = L.map('map').setView([39.0392, 125.7625], 8); // Centered on Pyongyang, North Korea
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

let waypoints = [];
let markers = [];
let routeLayer = null;
let overboundWaypoints = [];

// Map click handler with nearest node snapping
map.on('click', async function(e) {
  const { lat, lng } = e.latlng;
  
  // Check if we're within bounds by trying to get nearest node
  try {
    const response = await fetch(`http://localhost:5000/nearest/v1/driving/${lng},${lat}?number=1`);
    if (!response.ok) {
      showNotification('Location is outside the map coverage area. Please try a different location.', 'warning');
      overboundWaypoints.push({lat, lng, reason: 'Out of bounds'});
      updateProjectInfo();
      return;
    }
    
    const data = await response.json();
    if (data.waypoints && data.waypoints.length > 0) {
      const nearestNode = data.waypoints[0].location;
      const snappedLat = nearestNode[1];
      const snappedLng = nearestNode[0];
      
      waypoints.push([snappedLng, snappedLat]);
      const marker = L.marker([snappedLat, snappedLng], { 
        draggable: true,
        icon: L.divIcon({
          className: 'custom-marker',
          html: '<i class="fas fa-map-marker-alt" style="color: #667eea; font-size: 24px;"></i>',
          iconSize: [24, 24],
          iconAnchor: [12, 24]
        })
      }).addTo(map);
      
      marker.on('dragend', async function(ev) {
        const idx = markers.indexOf(marker);
        if (idx !== -1) {
          const { lat, lng } = ev.target.getLatLng();
          
          // Snap to nearest node when dragging
          try {
            const dragResponse = await fetch(`http://localhost:5000/nearest/v1/driving/${lng},${lat}?number=1`);
            if (dragResponse.ok) {
              const dragData = await dragResponse.json();
              if (dragData.waypoints && dragData.waypoints.length > 0) {
                const nearestNode = dragData.waypoints[0].location;
                waypoints[idx] = [nearestNode[0], nearestNode[1]];
                ev.target.setLatLng([nearestNode[1], nearestNode[0]]);
              }
            }
          } catch (error) {
            console.error('Error snapping to nearest node:', error);
          }
        }
      });
      
      marker.on('click', function() {
        const idx = markers.indexOf(marker);
        if (idx !== -1) {
          map.removeLayer(marker);
          markers.splice(idx, 1);
          waypoints.splice(idx, 1);
        }
      });
      
      markers.push(marker);
      
      // Show notification about snapping
      const originalDistance = Math.sqrt(Math.pow(lng - snappedLng, 2) + Math.pow(lat - snappedLat, 2));
      if (originalDistance > 0.001) {
        showNotification('Snapped to nearest road node', 'info');
      }
    }
    updateProjectInfo();
  } catch (error) {
    console.error('Error checking nearest node:', error);
    showNotification('Unable to verify location. Please try again.', 'error');
    overboundWaypoints.push({lat, lng, reason: 'Error contacting server'});
    updateProjectInfo();
  }
});

// Clear waypoints and routes
document.getElementById('clear-waypoints').onclick = function() {
  markers.forEach(m => map.removeLayer(m));
  markers = [];
  waypoints = [];
  
  // Clear route layer
  if (routeLayer) {
    map.removeLayer(routeLayer);
    routeLayer = null;
  }
  
  hideRouteInfo();
  overboundWaypoints = [];
  updateProjectInfo();
  showNotification('All waypoints and routes cleared', 'info');
};

// Add test waypoints
document.getElementById('add-test-waypoints').onclick = function() {
  // Clear existing waypoints first
  markers.forEach(m => map.removeLayer(m));
  markers = [];
  waypoints = [];
  
  if (routeLayer) {
    map.removeLayer(routeLayer);
    routeLayer = null;
  }
  
  // Add some predefined waypoints in North Korea
  const testCoords = [
    [125.7625, 39.0392], // Pyongyang
    [125.7551, 39.0194], // Pyongyang area
    [125.3441, 37.6777], // Another area
    [127.0078, 39.9183]  // Another area
  ];
  
  testCoords.forEach((coord, index) => {
    waypoints.push(coord);
    const marker = L.marker([coord[1], coord[0]], { 
      draggable: true,
      icon: L.divIcon({
        className: 'custom-marker',
        html: '<i class="fas fa-map-marker-alt" style="color: #667eea; font-size: 24px;"></i>',
        iconSize: [24, 24],
        iconAnchor: [12, 24]
      })
    }).addTo(map);
    
    marker.on('dragend', async function(ev) {
      const idx = markers.indexOf(marker);
      if (idx !== -1) {
        const { lat, lng } = ev.target.getLatLng();
        
        // Snap to nearest node when dragging
        try {
          const dragResponse = await fetch(`http://localhost:5000/nearest/v1/driving/${lng},${lat}?number=1`);
          if (dragResponse.ok) {
            const dragData = await dragResponse.json();
            if (dragData.waypoints && dragData.waypoints.length > 0) {
              const nearestNode = dragData.waypoints[0].location;
              waypoints[idx] = [nearestNode[0], nearestNode[1]];
              ev.target.setLatLng([nearestNode[1], nearestNode[0]]);
            }
          }
        } catch (error) {
          console.error('Error snapping to nearest node:', error);
        }
      }
    });
    
    marker.on('click', function() {
      const idx = markers.indexOf(marker);
      if (idx !== -1) {
        map.removeLayer(marker);
        markers.splice(idx, 1);
        waypoints.splice(idx, 1);
      }
    });
    
    markers.push(marker);
  });
  
  map.fitBounds(L.latLngBounds(testCoords.map(c => [c[1], c[0]])));
  showNotification('Test waypoints added', 'success');
};

// Calculate route
document.getElementById('calculate').onclick = async function() {
  const service = document.getElementById('service').value;
  
  if (waypoints.length < 2) {
    showNotification('Please add at least two waypoints.', 'warning');
    return;
  }
  
  // For route service, only allow 2 waypoints
  if (service === 'route' && waypoints.length > 2) {
    showNotification('Route service only supports 2 waypoints. Please remove extra waypoints or use Trip service.', 'warning');
    return;
  }
  
  // Check for duplicate coordinates
  const uniqueWaypoints = waypoints.filter((wp, index, arr) => 
    arr.findIndex(w => w[0] === wp[0] && w[1] === wp[1]) === index
  );
  
  if (uniqueWaypoints.length < 2) {
    showNotification('Please add at least two different waypoints.', 'warning');
    return;
  }
  
  const coords = uniqueWaypoints.map(wp => wp.join(',')).join(';');
  console.log('Sending coordinates:', coords);
  
  let url = '';
  if (service === 'route') {
    url = `http://localhost:5000/route/v1/driving/${coords}?overview=full&geometries=geojson`;
  } else if (service === 'trip') {
    url = `http://localhost:5000/trip/v1/driving/${coords}?overview=full&geometries=geojson`;
  }
  
  await fetchAndDisplayAndDraw(url, service);
};

// Fetch and display route
async function fetchAndDisplayAndDraw(url, service) {
  const calculateBtn = document.getElementById('calculate');
  
  // Update button with loading state
  const originalText = calculateBtn.innerHTML;
  calculateBtn.innerHTML = '<span class="loading"></span> Calculating...';
  calculateBtn.disabled = true;
  
  if (routeLayer) {
    map.removeLayer(routeLayer);
    routeLayer = null;
  }
  
  hideRouteInfo();
  
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    const data = await res.json();
    
    // Check if route/trip has valid data
    let hasValidRoute = false;
    let routeData = null;
    let waypointSequence = null;
    
    if (service === 'route' && data.routes && data.routes[0] && data.routes[0].distance > 0) {
      routeLayer = L.geoJSON(data.routes[0].geometry, { 
        color: '#667eea', 
        weight: 4,
        opacity: 0.8
      }).addTo(map);
      hasValidRoute = true;
      routeData = data.routes[0];
    } else if (service === 'trip' && data.trips && data.trips[0] && data.trips[0].distance > 0) {
      routeLayer = L.geoJSON(data.trips[0].geometry, { 
        color: '#28a745', 
        weight: 4,
        opacity: 0.8
      }).addTo(map);
      hasValidRoute = true;
      routeData = data.trips[0];
      
      // Extract waypoint sequence for TSP
      if (data.waypoints) {
        waypointSequence = data.waypoints.map((wp, index) => ({
          originalIndex: wp.waypoint_index,
          location: wp.location,
          name: wp.name || `Waypoint ${index + 1}`
        }));
      }
    }
    
    if (hasValidRoute && routeData) {
      displayRouteInfo(routeData, service, waypointSequence);
      showNotification('Route calculated successfully!', 'success');
    } else {
      showNotification('No valid route found. Try different coordinates.', 'error');
    }
  } catch (e) {
    console.error('API Error:', e);
    showNotification('Failed to calculate route. Please try again.', 'error');
  } finally {
    calculateBtn.innerHTML = originalText;
    calculateBtn.disabled = false;
  }
}

// Display route information
function displayRouteInfo(routeData, service, waypointSequence = null) {
  const routeInfo = document.getElementById('route-info');
  const routeDetails = document.getElementById('route-details');
  
  let stats = [];
  
  if (service === 'route') {
    const distance = (routeData.distance / 1000).toFixed(2);
    const duration = Math.round(routeData.duration / 60);
    stats = [
      { value: distance, label: 'Distance (km)', icon: 'fas fa-road' },
      { value: duration, label: 'Duration (min)', icon: 'fas fa-clock' },
      { value: 'Route', label: 'Service Type', icon: 'fas fa-route' },
      { value: waypoints.length, label: 'Waypoints', icon: 'fas fa-map-pin' }
    ];
  } else if (service === 'trip') {
    const distance = (routeData.distance / 1000).toFixed(2);
    const duration = Math.round(routeData.duration / 60);
    stats = [
      { value: distance, label: 'Total Distance (km)', icon: 'fas fa-road' },
      { value: duration, label: 'Total Duration (min)', icon: 'fas fa-clock' },
      { value: 'TSP', label: 'Service Type', icon: 'fas fa-sync' },
      { value: waypoints.length, label: 'Waypoints', icon: 'fas fa-map-pin' }
    ];
  }
  
  routeDetails.innerHTML = stats.map(stat => `
    <div class="route-stat">
      <div class="route-stat-value">
        <i class="${stat.icon}"></i> ${stat.value}
      </div>
      <div class="route-stat-label">${stat.label}</div>
    </div>
  `).join('');
  
  // Add waypoint sequence for TSP
  if (service === 'trip' && waypointSequence) {
    const sequenceDiv = document.createElement('div');
    sequenceDiv.style.cssText = `
      margin-top: 16px;
      padding: 12px;
      background: white;
      border-radius: 8px;
      border: 1px solid #e1e5e9;
    `;
    
    sequenceDiv.innerHTML = `
      <div style="font-weight: 600; color: #2c3e50; margin-bottom: 8px; font-size: 14px;">
        <i class="fas fa-route"></i> Optimized Route Sequence:
      </div>
      <div style="font-size: 12px; color: #666;">
        ${waypointSequence.map((wp, index) => 
          `${index + 1}. ${wp.name} (${wp.location[1].toFixed(5)}, ${wp.location[0].toFixed(5)})`
        ).join('<br>')}
      </div>
    `;
    
    routeDetails.appendChild(sequenceDiv);
  }
  
  routeInfo.style.display = 'block';
  updateProjectInfo();
}

// Hide route info
function hideRouteInfo() {
  document.getElementById('route-info').style.display = 'none';
}

// Notification system
function showNotification(message, type = 'info') {

  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 8px;
    color: white;
    font-weight: 600;
    z-index: 10000;
    animation: slideIn 0.3s ease;
    max-width: 300px;
  `;
  
  // Set background color based on type
  switch(type) {
    case 'success':
      notification.style.background = '#28a745';
      break;
    case 'error':
      notification.style.background = '#dc3545';
      break;
    case 'warning':
      notification.style.background = '#ffc107';
      notification.style.color = '#333';
      break;
    default:
      notification.style.background = '#17a2b8';
  }
  
  notification.textContent = message;
  document.body.appendChild(notification);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// CSS animations for notifs
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
`;
document.head.appendChild(style);

// Add project info and overbound waypoints below route details
function updateProjectInfo() {
  let info = '';
  if (overboundWaypoints.length > 0) {
    info = `<div style="margin-top:16px; color:#dc3545; font-size:13px;">
      <strong>Rejected Waypoints:</strong>
      <ul style="margin:4px 0 0 16px;">`;
    overboundWaypoints.forEach(wp => {
      info += `<li>${wp.lat.toFixed(5)}, ${wp.lng.toFixed(5)} &mdash; ${wp.reason}</li>`;
    });
    info += `</ul></div>`;
  }
  let aboutDiv = document.getElementById('about-info');
  if (!aboutDiv) {
    aboutDiv = document.createElement('div');
    aboutDiv.id = 'about-info';
    document.getElementById('route-info').appendChild(aboutDiv);
  }
  aboutDiv.innerHTML = info;
}