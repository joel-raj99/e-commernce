import Shipping from '../model/ShippingModel.js';

export const getShipping = async (req, res) => {
  try {
    const ship = await Shipping.findById(req.params.id);
    if (!ship) return res.status(404).json({ message: 'Not found' });
    res.json(ship);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateShipping = async (req, res) => {
  try {
    const { status, carrier, trackingNumber, note } = req.body;
    const ship = await Shipping.findById(req.params.id);
    if (!ship) return res.status(404).json({ message: 'Not found' });
    if (status) ship.status = status;
    if (carrier) ship.carrier = carrier;
    if (trackingNumber) ship.trackingNumber = trackingNumber;
    if (note) ship.history.push({ status: ship.status, note, date: new Date() });
    await ship.save();
    res.json(ship);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
