const LOCAL_VEHICLE_IMAGES = {
    '2025-tesla-model3': '/images/2025-tesla-model3.jpg',
    '2024-tesla-modely': '/images/2024-tesla-modely.jpg',
    '2024-ford-f150lightning': '/images/2024-ford-f150lightning.jpg',
    '2025-nissan-leaf': '/images/2025-nissan-leaf.jpg',
    '2023-hyundai-ioniq5': '/images/2023-hyundai-ioniq5.jpg',
    '2022-kia-ev6': '/images/2022-kia-ev6.jpg',
    '2021-chevrolet-boltev': '/images/2021-chevrolet-bolt.jpg',
    '2023-porsche-taycan': '/images/2023-porsche-taycan.jpg',
}

function vehicleImageKey(vehicle) {
    const make = String(vehicle.make || '').toLowerCase().replace(/[^a-z0-9]/g, '')
    const model = String(vehicle.model || '').toLowerCase().replace(/[^a-z0-9]/g, '')
    return `${vehicle.year}-${make}-${model}`
}

export function getVehicleImage(vehicle) {
    return vehicle.imageUrl || LOCAL_VEHICLE_IMAGES[vehicleImageKey(vehicle)] || '/images/wattway-hero.png'
}
