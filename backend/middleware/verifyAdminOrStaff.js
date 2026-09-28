const verifyAdminOrStaff = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'staff' || req.user.role === 'admin_staff')) {
    next();
  } else {
    res.status(403).json({ message: 'Forbidden. Admin or Staff access required.' });
  }
};

export default verifyAdminOrStaff;
