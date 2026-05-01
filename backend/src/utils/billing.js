function getMaintenanceAmount(flatType) {
  const feeMap = {
    "1-room": 2000,
    "2-rooms": 3000,
    "3-rooms": 4000,
    "4-rooms": 5000,
    "5-rooms": 6000,
  };

  return feeMap[flatType] || 0;
}

module.exports = { getMaintenanceAmount };
