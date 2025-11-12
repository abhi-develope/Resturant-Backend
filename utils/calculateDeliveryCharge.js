function calculateDeliveryCharge(distance) {
  const BASE_CHARGE = parseFloat(process.env.BASE_DELIVERY_CHARGE) || 20;
  const CHARGE_PER_KM = parseFloat(process.env.CHARGE_PER_KM) || 10;

  if (distance <= 2) {
    return BASE_CHARGE;
  }

  const additionalDistance = distance - 2;
  const additionalCharge = additionalDistance * CHARGE_PER_KM;

  return Math.round((BASE_CHARGE + additionalCharge) * 100) / 100;
}

module.exports = calculateDeliveryCharge;
