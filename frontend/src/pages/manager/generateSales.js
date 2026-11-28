import React, { useState, useEffect } from 'react';
import PageLoader, { InlineDataLoader } from '../../components/PageLoader';

import { useNavigate, Link, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  FaChartLine,
  FaBox,
  FaBars,
  FaSignOutAlt,
  FaUser,
  FaFileInvoice,
  FaSearch,
  FaTimes,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaChartBar,
  FaUsers,
  FaReceipt,
  FaShoppingCart,
  FaEnvelope
} from 'react-icons/fa';
import '../sales/payments.css';
import '../sales/dashboard.css';
import '../sales/generateSalesForm.css';
import '../sales/salesHeader.css';
import logo from '../../images/logo.png';
import { getCustomers, getSpareParts, createPayment } from '../../services/api';
import { getCurrentDateTime } from '../../utils/dateTime';
import ThemeToggle from '../../components/ThemeToggle';
import LanguageSelector from '../../components/LanguageSelector';
import { useTranslation } from '../../utils/useTranslation';

function ManagerGenerateSales() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);

  const [customers, setCustomers] = useState([]);
  const [spareParts, setSpareParts] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customerSearchInput, setCustomerSearchInput] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [selectedParts, setSelectedParts] = useState([]);
  const [partSearchInput, setPartSearchInput] = useState('');
  const [showPartDropdown, setShowPartDropdown] = useState(false);
  const [letters, setLetters] = useState('');
  const [priceType, setPriceType] = useState('retail');
  const [currentDateTime, setCurrentDateTime] = useState(getCurrentDateTime());

  useEffect(() => {
    const userData = localStorage.getItem('user') || sessionStorage.getItem('user');
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        const allowed =
          parsedUser.userType === 'admin' ||
          (parsedUser.userType === 'employee' &&
            (parsedUser.department === 'Manager' || parsedUser.department === 'Administration'));
        if (!allowed) {
          setLoading(false);
          navigate('/login');
          return;
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
        setLoading(false);
        setTimeout(() => navigate('/login'), 2000);
        return;
      }
    } else {
      setLoading(false);
      setTimeout(() => navigate('/login'), 1000);
      return;
    }
    setLoading(false);
  }, [navigate]);

  useEffect(() => {
    const loadData = async () => {
      setLoadingData(true);
      try {
        const [customersRes, sparePartsRes] = await Promise.all([
          getCustomers(),
          getSpareParts()
        ]);
        if (customersRes.success && customersRes.customers) {
          const formatted = customersRes.customers
            .map(c => ({
              id: c.id,
              name: c.name,
              phone: c.phone,
              created_at: c.created_at || c.registeredDate || c.registered_date
            }))
            .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
          setCustomers(formatted);
        }
        if (sparePartsRes.success && sparePartsRes.spareParts) {
          const formatted = sparePartsRes.spareParts.map(p => ({
            id: p.id,
            name: p.part_name,
            partNumber: p.part_number,
            brand: p.brand_name || 'Unknown',
            wholesale_price: p.wholesale_price != null ? Number(p.wholesale_price) : null,
            retail_price: p.retail_price != null ? Number(p.retail_price) : null,
            unitPrice: p.retail_price,
            status: p.status,
            stockQuantity: p.quantity != null ? Number(p.quantity) : 0
          }));
          setSpareParts(formatted);
        }
      } catch (error) {
        console.error('Error loading data:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.message || 'Failed to load customers or spare parts.',
          confirmButtonColor: '#1a3a5f'
        });
      } finally {
        setLoadingData(false);
      }
    };
    loadData();
    const dateTimeInterval = setInterval(() => setCurrentDateTime(getCurrentDateTime()), 1000);
    return () => clearInterval(dateTimeInterval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.customer-search-container')) setShowCustomerDropdown(false);
      if (!event.target.closest('.part-search-container')) setShowPartDropdown(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (loading) {
    return <PageLoader message={t.loading || 'Loading...'} />;
  }
  if (!user) return null;

  const handleLogout = async () => {
    const result = await Swal.fire({
      icon: 'question',
      title: 'Logout',
      text: 'Are you sure you want to logout?',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, logout',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    localStorage.removeItem('user');
    sessionStorage.removeItem('user');
    navigate('/login');
  };

  const capitalizeName = (name) => {
    if (!name) return '';
    return name.toLowerCase().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  const formatPrice = (price) => {
    if (!price) return '0';
    return parseFloat(price).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  };

  const selectedCustomer = customers.find(c => String(c.id) === String(selectedCustomerId));
  const customerPhone = selectedCustomer?.phone || '';

  const filteredCustomers = customerSearchInput.trim()
    ? customers.filter(c =>
        c.name.toLowerCase().includes(customerSearchInput.toLowerCase()) ||
        (c.phone && c.phone.includes(customerSearchInput))
      )
    : customers;

  const filteredParts = spareParts.filter(part => {
    const notSelected = !selectedParts.find(sp => String(sp.partId) === String(part.id));
    const searchLower = partSearchInput.toLowerCase();
    const matches = (part.name && part.name.toLowerCase().includes(searchLower)) ||
      (part.partNumber && part.partNumber.toLowerCase().includes(searchLower)) ||
      (part.brand && part.brand.toLowerCase().includes(searchLower));
    return notSelected && matches;
  });

  const handleCustomerSearchChange = (e) => {
    setCustomerSearchInput(e.target.value);
    setShowCustomerDropdown(true);
    if (!e.target.value) setSelectedCustomerId('');
  };

  const handleCustomerSelect = (customer) => {
    setSelectedCustomerId(customer.id);
    setCustomerSearchInput(capitalizeName(customer.name));
    setShowCustomerDropdown(false);
  };

  const handlePartSearchChange = (e) => {
    setPartSearchInput(e.target.value);
    setShowPartDropdown(true);
  };

  const handleCustomerFieldFocus = () => {
    setShowCustomerDropdown(true);
  };

  const handlePartSelect = (part) => {
    const alreadySelected = selectedParts.find(sp => String(sp.partId) === String(part.id));
    if (alreadySelected) {
      Swal.fire({
        icon: 'info',
        title: 'Part Already Added',
        text: 'This part is already in your list.',
        confirmButtonColor: '#1a3a5f'
      });
      setPartSearchInput('');
      setShowPartDropdown(false);
      return;
    }
    if (part.status === 'Out of Stock') {
      Swal.fire({
        icon: 'warning',
        title: 'Out of Stock',
        text: 'This spare part is out of stock. Please choose another part.',
        confirmButtonColor: '#1a3a5f'
      });
      return;
    }
    setSelectedParts([...selectedParts, { partId: part.id, part, quantity: 1 }]);
    setPartSearchInput('');
    setShowPartDropdown(false);
  };

  const handleRemovePart = (partId) => {
    setSelectedParts(selectedParts.filter(sp => String(sp.partId) !== String(partId)));
  };

  const handleUpdatePartQuantity = (partId, newQuantity) => {
    const raw = String(newQuantity).replace(/\D/g, '');
    let value = raw === '' ? 0 : Math.max(1, parseInt(raw, 10) || 0);

    setSelectedParts(prev =>
      prev.map(sp => {
        if (String(sp.partId) !== String(partId)) return sp;

        const stock = sp.part && sp.part.stockQuantity != null ? Number(sp.part.stockQuantity) : null;
        if (stock != null && stock > 0 && value > stock) {
          Swal.fire({
            icon: 'warning',
            title: 'Stock limit exceeded',
            text: `Only ${stock} unit(s) of "${capitalizeName(sp.part.name)}" are available in stock.`,
            confirmButtonColor: '#1a3a5f'
          });
          value = stock;
        }

        return { ...sp, quantity: value };
      })
    );
  };

  const getUnitPrice = (part) => {
    if (priceType === 'wholesale') return Number(part.wholesale_price) || Number(part.unitPrice) || 0;
    return Number(part.retail_price) || Number(part.unitPrice) || 0;
  };

  const getTotalAmount = () => {
    return selectedParts.reduce((sum, sp) => {
      const unitPrice = getUnitPrice(sp.part);
      const qty = Math.max(0, parseInt(sp.quantity, 10) || 0);
      return sum + unitPrice * qty;
    }, 0);
  };

  const totalPrice = getTotalAmount();

  const handleGenerateSale = async (e) => {
    e.preventDefault();
    if (!selectedCustomerId) {
      Swal.fire({ icon: 'error', title: 'Validation Error', text: 'Please select a customer.', confirmButtonColor: '#1a3a5f' });
      return;
    }
    if (selectedParts.length === 0) {
      Swal.fire({ icon: 'error', title: 'Validation Error', text: 'Please add at least one spare part.', confirmButtonColor: '#1a3a5f' });
      return;
    }
    try {
      const withQty = selectedParts.map(sp => ({
        sp,
        unitPrice: getUnitPrice(sp.part),
        qty: Math.max(0, parseInt(sp.quantity, 10) || 0)
      }));

      // Validate against stock quantities
      const overStock = withQty.find(({ sp, qty }) => {
        const stock = sp.part && sp.part.stockQuantity != null ? Number(sp.part.stockQuantity) : null;
        return stock != null && stock >= 0 && qty > stock;
      });

      if (overStock) {
        const stock = overStock.sp.part.stockQuantity;
        Swal.fire({
          icon: 'warning',
          title: 'Stock limit exceeded',
          text: `Quantity for "${capitalizeName(overStock.sp.part.name)}" cannot be greater than available stock (${stock}).`,
          confirmButtonColor: '#1a3a5f'
        });
        return;
      }

      const items = withQty
        .filter(({ qty }) => qty > 0)
        .map(({ sp, unitPrice, qty }) => ({
          sparepart_id: sp.part.id,
          quantity: qty,
          unit_price: unitPrice,
          total_amount: unitPrice * qty
        }));
      if (items.length === 0) {
        Swal.fire({ icon: 'error', title: 'Validation Error', text: 'Add at least one part with quantity > 0.', confirmButtonColor: '#1a3a5f' });
        return;
      }
      const response = await createPayment({
        customer_id: parseInt(selectedCustomerId),
        employee_id: user?.id || user?.employee_id || null,
        letters,
        price_type: priceType, // 'retail' | 'wholesale' - total_amount is calculated from these prices
        items
      });
      if (!response || !response.success) throw new Error(response?.message || 'Failed to save payment');
      setSelectedCustomerId('');
      setCustomerSearchInput('');
      setSelectedParts([]);
      setPartSearchInput('');
      setLetters('');
      Swal.fire({ icon: 'success', title: 'Success', text: 'Sale created. Pending approval.', confirmButtonColor: '#1a3a5f' });
      navigate('/manager/transactions');
    } catch (error) {
      console.error('Error creating payment:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to save payment. Please try again.',
        confirmButtonColor: '#1a3a5f'
      });
    }
  };

  return (
    <div className="payments-container">
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <img src={logo} alt="Logo" className="sidebar-logo" />
          <span className="sidebar-title">Mamuya System</span>
        </div>
        <nav className="sidebar-nav">
          <Link to="/manager/dashboard" className={'nav-item ' + (location.pathname === '/manager/dashboard' ? 'active' : '')}>
            <FaChartLine className="nav-icon" />
            <span>{t.dashboard}</span>
          </Link>
          <Link to="/manager/spareparts" className={'nav-item ' + (location.pathname === '/manager/spareparts' ? 'active' : '')}>
            <FaBox className="nav-icon" />
            <span>{t.spareParts}</span>
          </Link>
          <Link to="/manager/customers-info" className={'nav-item ' + (location.pathname === '/manager/customers-info' ? 'active' : '')}>
            <FaUsers className="nav-icon" />
            <span>{t.customerInfo}</span>
          </Link>
          <Link to="/manager/generate-sales" className={'nav-item ' + (location.pathname === '/manager/generate-sales' ? 'active' : '')}>
            <FaFileInvoice className="nav-icon" />
            <span>{t.generateSales}</span>
          </Link>
          <Link to="/manager/transactions" className={'nav-item ' + (location.pathname === '/manager/transactions' ? 'active' : '')}>
            <FaReceipt className="nav-icon" />
            <span>{t.transactions}</span>
          </Link>
          <Link to="/manager/loans" className={'nav-item ' + (location.pathname === '/manager/loans' ? 'active' : '')}>
            <FaMoneyBillWave className="nav-icon" />
            <span>{t.loans}</span>
          </Link>
          <Link to="/manager/messages" className={'nav-item ' + (location.pathname === '/manager/messages' ? 'active' : '')}>
            <FaEnvelope className="nav-icon" />
            <span>{t.messages}</span>
          </Link>
          <Link to="/manager/sales" className={'nav-item ' + (location.pathname === '/manager/sales' ? 'active' : '')}>
            <FaShoppingCart className="nav-icon" />
            <span>{t.sales}</span>
          </Link>
          <Link to="/manager/reports" className={'nav-item ' + (location.pathname === '/manager/reports' ? 'active' : '')}>
            <FaChartBar className="nav-icon" />
            <span>{t.reports}</span>
          </Link>
        </nav>
      </aside>

      <div className="main-content">
        <header className="payments-header">
          <div className="header-left">
            <button className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <FaBars />
            </button>
            <h1 className="page-title">{t.generateSales}</h1>
          </div>
          <div className="header-right">
            <div className="manager-date-time">
              <FaCalendarAlt />
              <span>{currentDateTime}</span>
            </div>
            <ThemeToggle />
            <LanguageSelector />
            <div className="user-info">
              <FaUser className="user-icon" />
              <span className="user-name">{capitalizeName(user?.full_name || user?.username || 'Manager')}</span>
            </div>
            <button className="logout-btn" onClick={handleLogout}>
              <FaSignOutAlt /> {t.logout}
            </button>
          </div>
        </header>

        <div className="payments-content">
          <div className="dashboard-content">
            <div className="dashboard-card sale-form-card">
              <div className="card-header">
                <h2>Generate Sales</h2>
              </div>
              <div className="card-body">
                {loadingData ? (
                  <InlineDataLoader message={t.loadingCustomersParts || 'Loading customers and spare parts...'} />
                ) : (
                  <form className="sale-form" onSubmit={handleGenerateSale}>
                    <div className="sale-form__price">
                      <span className="sale-form__label">Price type</span>
                      <div className="sale-form__segment" role="group" aria-label="Price type">
                        <button
                          type="button"
                          className={priceType === 'retail' ? 'is-active' : ''}
                          onClick={() => setPriceType('retail')}
                        >
                          Retail price
                        </button>
                        <button
                          type="button"
                          className={priceType === 'wholesale' ? 'is-active' : ''}
                          onClick={() => setPriceType('wholesale')}
                        >
                          Wholesale price
                        </button>
                      </div>
                    </div>

                    <div className="sale-form__grid">
                      <section className="sale-form__panel">
                        <h3 className="sale-form__panel-title">{t.customer}</h3>
                        <label className="sale-field">
                          <span className="sale-form__label">{t.customer} *</span>
                          <div className="sale-search customer-search-container">
                            <FaSearch className="sale-search__icon" />
                            <input
                              type="text"
                              className="sale-input sale-input--search"
                              value={customerSearchInput}
                              onChange={handleCustomerSearchChange}
                              onFocus={handleCustomerFieldFocus}
                              placeholder={t.searchCustomer}
                              required={!selectedCustomerId}
                            />
                            {showCustomerDropdown && filteredCustomers.length > 0 && (
                              <div className="sale-menu">
                                {filteredCustomers.map(customer => (
                                  <button
                                    type="button"
                                    key={customer.id}
                                    className="sale-menu__item"
                                    onClick={() => handleCustomerSelect(customer)}
                                  >
                                    <span className="sale-menu__title">{capitalizeName(customer.name)}</span>
                                    <span className="sale-menu__meta">{customer.phone}</span>
                                  </button>
                                ))}
                              </div>
                            )}
                            {showCustomerDropdown && filteredCustomers.length === 0 && (
                              <div className="sale-menu sale-menu--empty">No customers found</div>
                            )}
                          </div>
                        </label>
                        <label className="sale-field">
                          <span className="sale-form__label">{t.phone}</span>
                          <input
                            type="text"
                            className="sale-input sale-input--readonly"
                            value={customerPhone}
                            readOnly
                            placeholder={t.customerPhonePlaceholder}
                          />
                        </label>
                      </section>

                      <section className="sale-form__panel">
                        <h3 className="sale-form__panel-title">{t.addSparePart}</h3>
                        <label className="sale-field">
                          <span className="sale-form__label">{t.totalAmount}</span>
                          <input
                            type="text"
                            className="sale-input sale-input--total"
                            value={totalPrice ? `TZS ${formatPrice(totalPrice)}` : 'TZS 0'}
                            readOnly
                          />
                        </label>
                        <label className="sale-field">
                          <span className="sale-form__label">{t.addSparePart}</span>
                          <div className="sale-search part-search-container">
                            <FaSearch className="sale-search__icon" />
                            <input
                              type="text"
                              className="sale-input sale-input--search"
                              value={partSearchInput}
                              onChange={handlePartSearchChange}
                              onFocus={() => setShowPartDropdown(true)}
                              placeholder={t.searchSparePart}
                            />
                            {showPartDropdown && partSearchInput && filteredParts.length > 0 && (
                              <div className="sale-menu">
                                {filteredParts.map(part => (
                                  <button
                                    type="button"
                                    key={part.id}
                                    className="sale-menu__item"
                                    onClick={() => handlePartSelect(part)}
                                  >
                                    <span className="sale-menu__title">{capitalizeName(part.name)}</span>
                                    <span className="sale-menu__meta">
                                      {part.partNumber} - {part.brand} - TZS {formatPrice(priceType === 'wholesale' ? (part.wholesale_price ?? part.unitPrice) : (part.retail_price ?? part.unitPrice))}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            )}
                            {showPartDropdown && partSearchInput && filteredParts.length === 0 && (
                              <div className="sale-menu sale-menu--empty">No spare parts found</div>
                            )}
                          </div>
                        </label>
                      </section>
                    </div>

                    {selectedParts.length > 0 && (
                      <div className="sale-parts">
                        <div className="sale-parts__head">
                          <span>{t.selectedParts}</span>
                          <span className="sale-parts__count">{selectedParts.length}</span>
                        </div>
                        <ul className="sale-parts__list">
                          {selectedParts.map((selectedPart) => {
                            const unitPrice = getUnitPrice(selectedPart.part);
                            const partTotal = unitPrice * Number(selectedPart.quantity);
                            return (
                              <li key={selectedPart.partId} className="sale-part">
                                <div className="sale-part__main">
                                  <div className="sale-part__name">{capitalizeName(selectedPart.part.name)}</div>
                                  <div className="sale-part__meta">
                                    {selectedPart.part.partNumber} - TZS {formatPrice(getUnitPrice(selectedPart.part))} each ({priceType === 'wholesale' ? 'wholesale' : 'retail'})
                                  </div>
                                  <div className="sale-part__qty">
                                    <label>
                                      <span>{t.quantity}</span>
                                      <input
                                        type="text"
                                        inputMode="numeric"
                                        className="sale-input sale-input--qty"
                                        placeholder="Enter quantity"
                                        value={selectedPart.quantity === 0 ? '' : selectedPart.quantity}
                                        onChange={(e) => handleUpdatePartQuantity(selectedPart.partId, e.target.value)}
                                      />
                                    </label>
                                    <span className="sale-part__line-total">
                                      {t.total} ({priceType === 'wholesale' ? 'wholesale' : 'retail'}): TZS {formatPrice(partTotal)}
                                    </span>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="sale-part__remove"
                                  onClick={() => handleRemovePart(selectedPart.partId)}
                                >
                                  <FaTimes /> {t.remove}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    <div className="sale-form__actions">
                      <button type="submit" className="sale-submit">
                        <FaFileInvoice />
                        {t.generateSale}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManagerGenerateSales;
