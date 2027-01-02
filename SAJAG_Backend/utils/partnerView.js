// contact details are only for signed-in users.
const partnerView = (partner, user) => {
  if (!partner || user) return partner;
  const { contactPerson, contactEmail, contactPhone, ...rest } = partner;
  return rest;
};

module.exports = { partnerView };
