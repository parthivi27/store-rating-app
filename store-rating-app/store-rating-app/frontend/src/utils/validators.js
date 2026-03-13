export const validators = {
  name: (val) => {
    if (!val) return 'Name is required';
    if (val.length < 20) return 'Name must be at least 20 characters';
    if (val.length > 60) return 'Name must be at most 60 characters';
    return '';
  },
  email: (val) => {
    if (!val) return 'Email is required';
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(val)) return 'Invalid email address';
    return '';
  },
  address: (val) => {
    if (!val) return 'Address is required';
    if (val.length > 400) return 'Address must be at most 400 characters';
    return '';
  },
  password: (val) => {
    if (!val) return 'Password is required';
    if (val.length < 8 || val.length > 16) return 'Password must be 8-16 characters';
    if (!/[A-Z]/.test(val)) return 'Password must contain at least one uppercase letter';
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(val)) return 'Password must contain at least one special character';
    return '';
  },
};

export const validate = (fields, data) => {
  const errors = {};
  fields.forEach((field) => {
    if (validators[field]) {
      const err = validators[field](data[field]);
      if (err) errors[field] = err;
    }
  });
  return errors;
};
