import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getAllStates, getDistricts } from "india-state-district";
import {
  Search, ShoppingBag, UserRound, Menu, Heart, Truck,
  ShieldCheck, Headphones, Star, X, Plus, Minus,
  Trash2, ArrowRight, SlidersHorizontal, ChevronRight, Eye, EyeOff
} from "lucide-react";
import "./App.css";
import { supabase } from "./supabase";

const imageSets = {
  Fashion: [
    "photo-1529139574466-a303027c1d8b",
    "photo-1483985988355-763728e1935b",
    "photo-1490481651871-ab68de25d43d",
    "photo-1434389677669-e08b4cac3105"
  ],
  Electronics: [
    "photo-1505740420928-5e560c06d30e",
    "photo-1523275335684-37898b6baf30",
    "photo-1511707171634-5f897ff02aa9",
    "photo-1496181133206-80ce9b88a853"
  ],
  Beauty: [
    "photo-1596462502278-27bfdc403348",
    "photo-1608248543803-ba4f8c70ae0b",
    "photo-1601049541289-9b1b7bbbfe19",
    "photo-1611930022073-b7a4ba5fcccd"
  ],
  Home: [
    "photo-1616486338812-3dadae4b4ace",
    "photo-1600210492486-724fe5c67fb0",
    "photo-1618221195710-dd6b41faaea6",
    "photo-1600607687939-ce8a6c25118c"
  ],
  Footwear: [
    "photo-1542291026-7eec264c27ff",
    "photo-1543163521-1bf539c55dd2",
    "photo-1495555961986-6d4c1ecb7be3",
    "photo-1460353581641-37baddab0fa2"
  ],
  Accessories: [
    "photo-1523170335258-f5ed11844a49",
    "photo-1584917865442-de89df76afd3",
    "photo-1576053139778-7e32f2ae3cfd",
    "photo-1506629905607-d9c297d2c4a3"
  ],
  Grocery: [
    "photo-1542838132-92c53300491e",
    "photo-1543168256-418811576931",
    "photo-1518843875459-f738682238a6",
    "photo-1608686207856-001b95cf60ca"
  ],
};

const photo = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;


const categories = [
  "All", "Fashion", "Electronics", "Beauty",
  "Home", "Footwear", "Accessories", "Grocery"
];

const money = (amount) =>
  "₹" + amount.toLocaleString("en-IN");

function App() {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .from("products")
        .select(`
        id,
        name,
        description,
        price,
        compare_at_price,
        stock,
        image_url,
        categories(name)
      `)
        .eq("is_active", true);

      if (error) {
        console.error("Products loading error:", error);
        return;
      }

      const formattedProducts = (data || []).map((product) => {
        const productCategory = product.categories?.name || "Other";

        return {
          id: product.id,
          name: product.name,
          category: productCategory,
          price: Number(product.price),
          oldPrice: Number(product.compare_at_price || product.price),
          rating: 4.5,
          reviews: 0,
          description: product.description || "",
          images: product.image_url
            ? [product.image_url]
            : imageSets[productCategory]?.map(photo) || [],
          stock: product.stock || 0
        };
      });

      setProducts(formattedProducts);
    };

    fetchProducts();
  }, []);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("anviCart")) || [];
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("anviWishlist")) || [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem("anviWishlist", JSON.stringify(wishlist));
  }, [wishlist]);
  useEffect(() => {
    localStorage.setItem("anviCart", JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setForgotMode(true);
        setShowAuth(true);
        setAuthMessage("Enter your new password.");
      }
    });

    return () => subscription.unsubscribe();
  }, []);
  const [selected, setSelected] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [showAccount, setShowAccount] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [showAddresses, setShowAddresses] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [addressesError, setAddressesError] = useState("");
  const [addressSaving, setAddressSaving] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const [addressForm, setAddressForm] = useState({
    full_name: "",
    phone: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    district: "",
    postal_code: "",
    country: "India",
    is_default: false
  });
  const indiaStates = getAllStates();

  const selectedStateCode =
    indiaStates.find((state) => state.name === addressForm.state)?.code || "";

  const availableDistricts = selectedStateCode
    ? getDistricts(selectedStateCode)
    : [];

  const [showEmail, setShowEmail] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const [editProfile, setEditProfile] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [editFullName, setEditFullName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [forgotMode, setForgotMode] = useState(false);
  useEffect(() => {
    const loadUser = async () => {
      useEffect(() => {
        if (showOrders && user) {
          fetchOrders();
        }
      }, [showOrders, user]);
      useEffect(() => {
        if (showAddresses && user) {
          fetchAddresses();
        }
      }, [showAddresses, user]);
      useEffect(() => {
        if (showCheckout && user) {
          fetchAddresses();
        }
      }, [showCheckout, user]);
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };

    loadUser();

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user || null);
      });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }

    let active = true;

    const loadProfile = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, phone")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Profile loading error:", error);
        return;
      }

      if (active) setProfile(data);
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [user]);

  const filteredProducts = useMemo(() => {
    let result = products.filter((p) =>
      (!showWishlist || wishlist.includes(p.id)) &&
      (category === "All" || p.category === category) &&
      p.name.toLowerCase().includes(search.toLowerCase())
    );

    if (sort === "low") result.sort((a, b) => a.price - b.price);
    if (sort === "high") result.sort((a, b) => b.price - a.price);
    if (sort === "rating") result.sort((a, b) => b.rating - a.rating);

    return result;
  }, [products, search, category, sort, showWishlist, wishlist]);

  const addToCart = (product) => {
    setCart((old) => {
      const exists = old.find((item) => item.id === product.id);
      if (exists) {
        return old.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...old, { ...product, quantity: 1 }];
    });
  };

  const changeQuantity = (id, amount) => {
    setCart((old) =>
      old
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const toggleWishlist = (id) => {
    setWishlist((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id]
    );
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  const openProduct = (product) => {
    setSelected(product);
    setActiveImage(0);
  };
  const handleForgotPassword = async () => {
    if (!authEmail.trim()) {
      setAuthMessage("Please enter your email address first.");
      return;
    }

    setAuthLoading(true);
    setAuthMessage("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        authEmail.trim(),
        {
          redirectTo: window.location.origin,
        }
      );

      if (error) throw error;

      setAuthMessage("Password reset link sent! Please check your email.");
    } catch (error) {
      setAuthMessage(error.message);
    } finally {
      setAuthLoading(false);
    }
  };
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthMessage("");

    try {
      if (forgotMode) {
        const { error } = await supabase.auth.updateUser({
          password: authPassword,
        });

        if (error) throw error;

        setAuthMessage("Password updated successfully! Please login.");
        setForgotMode(false);
        setAuthPassword("");
        setAuthMode("login");
      } else if (authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: phoneNumber.trim(),
            },
          },
        });

        if (error) throw error;

        setAuthMessage(
          data.session
            ? "Account created successfully!"
            : "Account created! Please check your email."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword,
        });

        if (error) throw error;

        setShowAuth(false);
        setAuthEmail("");
        setAuthPassword("");
      }
    } catch (error) {
      setAuthMessage(error.message);
    } finally {
      setAuthLoading(false);
    }
  };
  const handleLogout = async () => {
    setAuthLoading(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      setUser(null);
      setProfile(null);
      setShowAccount(false);
      setAuthMessage("");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setAuthLoading(false);
    }
  };
  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    if (!user) return;

    setProfileSaving(true);

    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({
          full_name: editFullName.trim(),
          phone: editPhone.trim(),
        })
        .eq("id", user.id)
        .select("full_name, phone")
        .single();

      if (error) throw error;

      await supabase.auth.updateUser({
        data: {
          full_name: editFullName.trim(),
          phone: editPhone.trim(),
        },
      });

      setProfile(data);
      setEditProfile(false);
    } catch (error) {
      alert(error.message);
    } finally {
      setProfileSaving(false);
    }
  };
  const fetchOrders = async () => {
    if (!user) return;

    setOrdersLoading(true);
    setOrdersError("");

    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
        id,
        order_number,
        status,
        subtotal,
        shipping_fee,
        discount,
        total,
        payment_method,
        payment_status,
        shipping_address,
        created_at,
        order_items (
          id,
          product_name,
          unit_price,
          line_total
        )
      `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setOrders(data || []);
    } catch (error) {
      setOrdersError(error.message);
    } finally {
      setOrdersLoading(false);
    }
  };
  const fetchAddresses = async () => {
    if (!user) return;

    setAddressesLoading(true);
    setAddressesError("");

    try {
      const { data, error } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) throw error;

      const loadedAddresses = data || [];

      setAddresses(loadedAddresses);

      if (!selectedAddressId && loadedAddresses.length > 0) {
        const defaultAddress =
          loadedAddresses.find((address) => address.is_default) ||
          loadedAddresses[0];

        setSelectedAddressId(defaultAddress.id);
      }
    } catch (error) {
      setAddressesError(error.message);
    } finally {
      setAddressesLoading(false);
    }
  };
  const handlePlaceOrder = async () => {
    if (!user) {
      setCheckoutError("Please login first.");
      return;
    }

    if (!selectedAddressId) {
      setCheckoutError("Please select a delivery address.");
      return;
    }

    if (!cart.length) {
      setCheckoutError("Your cart is empty.");
      return;
    }

    setCheckoutLoading(true);
    setCheckoutError("");

    try {
      const orderItems = cart.map((item) => ({
        id: item.id,
        quantity: Number(item.quantity)
      }));

      const { data, error } = await supabase.rpc(
        "create_cod_order",
        {
          p_address_id: selectedAddressId,
          p_items: orderItems
        }
      );

      if (error) throw error;

      setShowCheckout(false);
      setShowCart(false);

      alert("Order placed successfully! Order ID: " + data);

      setShowOrders(true);
      await fetchOrders();

    } catch (error) {
      setCheckoutError(error.message);
    } finally {
      setCheckoutLoading(false);
    }
  };
  const handleAddressSubmit = async (e) => {
    e.preventDefault();

    if (!user) return;

    setAddressSaving(true);
    setAddressesError("");

    try {
      if (addressForm.is_default) {
        const { error: defaultError } = await supabase
          .from("addresses")
          .update({ is_default: false })
          .eq("user_id", user.id);

        if (defaultError) throw defaultError;
      }

      let result;

      if (editingAddress) {
        result = await supabase
          .from("addresses")
          .update(addressForm)
          .eq("id", editingAddress)
          .eq("user_id", user.id);
      } else {
        result = await supabase
          .from("addresses")
          .insert({
            ...addressForm,
            user_id: user.id
          });
      }

      if (result.error) throw result.error;

      setEditingAddress(null);

      setAddressForm({
        full_name: "",
        phone: "",
        address_line1: "",
        address_line2: "",
        city: "",
        state: "",
        district: "",

        postal_code: "",
        country: "India",
        is_default: false
      });

      await fetchAddresses();
    } catch (error) {
      console.error("Address saving error:", error);
      setAddressesError(error.message);
      alert("Address Error: " + error.message);
    } finally {
      setAddressSaving(false);
    }
  };
  const startEditAddress = (address) => {
    setEditingAddress(address.id);

    setAddressForm({
      full_name: address.full_name || "",
      phone: address.phone || "",
      address_line1: address.address_line1 || "",
      address_line2: address.address_line2 || "",
      city: address.city || "",
      state: address.state || "",
      district: address.district || "",
      postal_code: address.postal_code || "",
      country: address.country || "India",
      is_default: address.is_default || false
    });
  };

  const deleteAddress = async (addressId) => {
    const { error } = await supabase
      .from("addresses")
      .delete()
      .eq("id", addressId)
      .eq("user_id", user.id);

    if (error) {
      setAddressesError(error.message);
      return;
    }

    await fetchAddresses();
  };
  return (
    <div className="app">
      <div className="announcement">
        ✨ Welcome to AnviShop — Discover something wonderful
      </div>

      <header className="header">
        <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)}>
          <Menu />
        </button>

        <a className="logo" href="#">
          anvi<span>shop.</span>
        </a>

        <div className="search-box">
          <Search size={19} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your favourite products..."
          />
          {search && <button onClick={() => setSearch("")}><X size={17} /></button>}
        </div>

        <div className="header-actions">
          <button
            className="icon-action"
            onClick={() => {
              if (user) {
                setShowAccount(true);
              } else {
                setShowAuth(true);
              }
            }}
          >
            <UserRound />
            <span>Account</span>
          </button>
          <button
            className="icon-action"
            onClick={() => {
              setShowWishlist(!showWishlist);
              setCategory("All");
            }}
          >
            <Heart />
            <span>{showWishlist ? "All Products" : `Wishlist (${wishlist.length})`}</span>
          </button>
          <button className="icon-action cart-action" onClick={() => setShowCart(true)}>
            <ShoppingBag />
            <span>Cart</span>
            <b>{cartCount}</b>
          </button>
        </div>
      </header>

      <nav className={`categories ${mobileMenu ? "mobile-open" : ""}`}>
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? "active" : ""}
            onClick={() => {
              setCategory(item);
              setMobileMenu(false);
            }}
          >
            {item}
          </button>
        ))}
      </nav>

      <main>
        <section className="hero">
          <div className="hero-content">
            <span className="hero-tag">THE NEW WAY TO SHOP</span>
            <h1>Find Your<br /><span>Everyday Luxury.</span></h1>
            <p>
              Discover thoughtfully selected products,
              beautiful designs and amazing everyday deals.
            </p>
            <button className="primary-btn" onClick={() => {
              setCategory("All");
              document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
            }}>
              Explore Collection <ArrowRight size={18} />
            </button>
            <div className="hero-note">A little more style. A lot more you.</div>
          </div>
          <div className="hero-visual">
            <img src={photo("photo-1441986300917-64674bd600d8")} alt="AnviShop collection" />
            <div className="floating-card">
              <span>NEW COLLECTION</span>
              <strong>Made for you ✨</strong>
            </div>
          </div>
        </section>

        <section className="benefits">
          <div><Truck /><span><b>Reliable Delivery</b><small>Convenient shopping</small></span></div>
          <div><ShieldCheck /><span><b>Secure Experience</b><small>Shop with confidence</small></span></div>
          <div><Headphones /><span><b>Customer Support</b><small>Here to help</small></span></div>
        </section>

        <section className="products-section" id="products">
          <div className="section-heading">
            <div>
              <span className="eyebrow">CURATED FOR YOU</span>
              <h2>Explore Our Collection</h2>
              <p>Find something you'll love.</p>
            </div>
            <div className="sort-box">
              <SlidersHorizontal size={17} />
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">Featured</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          <div className="category-pills">
            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? "selected" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="result-count">
            Showing {filteredProducts.length} products
          </div>

          <div className="product-grid">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <motion.article
                  layout
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="product-card"
                  key={product.id}
                >
                  <div className="product-image" onClick={() => openProduct(product)}>
                    <img src={product.images[0]} alt={product.name} />
                    <span className="discount">
                      {Math.round((1 - product.price / product.oldPrice) * 100)}% OFF
                    </span>
                    <button
                      className={`wishlist-btn ${wishlist.includes(product.id) ? "liked" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product.id);
                      }}
                      aria-label="Add to wishlist"
                    >
                      <Heart size={18} fill={wishlist.includes(product.id) ? "currentColor" : "none"} />
                    </button>
                    <button className="quick-view" onClick={(e) => {
                      e.stopPropagation();
                      openProduct(product);
                    }}>
                      Quick View <ChevronRight size={15} />
                    </button>
                  </div>

                  <div className="product-info">
                    <span className="product-category">{product.category}</span>
                    <h3 onClick={() => openProduct(product)}>{product.name}</h3>
                    <div className="rating">
                      <Star size={14} fill="currentColor" />
                      <b>{product.rating}</b>
                      <span>({product.reviews} reviews)</span>
                    </div>
                    <div className="price-row">
                      <strong>{money(product.price)}</strong>
                      <del>{money(product.oldPrice)}</del>
                    </div>
                    <button className="add-btn" onClick={() => addToCart(product)}>
                      <ShoppingBag size={16} /> Add to Cart
                    </button>
                  </div>
                </motion.article>
              ))}
              {showAccount && (
                <motion.div
                  className="auth-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowAccount(false)}
                >
                  <motion.div
                    className="auth-modal account-modal"
                    initial={{ opacity: 0, scale: 0.85, y: 40 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="auth-close"
                      onClick={() => setShowAccount(false)}
                    >
                      <X size={20} />
                    </button>

                    <div className="auth-form-area">
                      <span className="auth-welcome">MY ANVISHOP ACCOUNT</span>

                      <h2>Welcome, {profile?.full_name || user?.user_metadata?.full_name || "User"}!</h2>

                      <p className="auth-subtitle">
                        Your personal shopping space.
                      </p>

                      <button
                        type="button"
                        className="auth-submit"
                        onClick={() => {
                          setEditFullName(profile?.full_name || user?.user_metadata?.full_name || "");
                          setEditPhone(profile?.phone || user?.user_metadata?.phone || "");
                          setEditProfile(true);
                        }}
                      >
                        Edit Profile
                        <ArrowRight size={18} />
                      </button>
                      <button
                        type="button"
                        className="auth-submit"
                        onClick={() => {
                          setShowAccount(false);
                          setShowOrders(true);
                        }}
                      >
                        <ShoppingBag size={18} />
                        My Orders
                        <ArrowRight size={18} />
                      </button>
                      <button
                        type="button"
                        className="auth-submit"
                        onClick={() => {
                          setShowOrders(true);
                        }}
                      >
                        <Truck size={18} />
                        My Addresses
                        <ArrowRight size={18} />
                      </button>
                      <div className="account-details">
                        <div>
                          <span>Full Name</span>
                          <strong>{profile?.full_name || "Not available"}</strong>
                        </div>

                        <div className="account-private-field">
                          <span>Email Address</span>
                          <button
                            type="button"
                            className="account-privacy-toggle"
                            onClick={() => setShowEmail(!showEmail)}
                          >
                            <strong>
                              {!user?.email
                                ? "Not available"
                                : showEmail
                                  ? user.email
                                  : user.email.replace(/^(.{2})[^@]*/, "$1••••")}
                            </strong>
                            {showEmail ? <EyeOff size={19} /> : <Eye size={19} />}
                          </button>
                        </div>

                        <div className="account-private-field">
                          <span>Mobile Number</span>
                          <button
                            type="button"
                            className="account-privacy-toggle"
                            onClick={() => setShowPhone(!showPhone)}
                          >
                            <strong>
                              {!profile?.phone
                                ? "Not available"
                                : showPhone
                                  ? profile.phone
                                  : `••••••${profile.phone.slice(-4)}`}
                            </strong>
                            {showPhone ? <EyeOff size={19} /> : <Eye size={19} />}
                          </button>
                        </div>
                      </div>

                      <AnimatePresence>
                        {editProfile && (
                          <motion.form
                            className="account-edit-form"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            onSubmit={handleProfileUpdate}
                          >
                            <h3>Edit Your Profile</h3>

                            <label>Full Name</label>
                            <input
                              type="text"
                              value={editFullName}
                              onChange={(e) => setEditFullName(e.target.value)}
                              placeholder="Enter your full name"
                              required
                            />

                            <label>Mobile Number</label>
                            <input
                              type="tel"
                              value={editPhone}
                              onChange={(e) => setEditPhone(e.target.value)}
                              placeholder="Enter mobile number"
                              maxLength={15}
                            />

                            <button
                              type="submit"
                              className="auth-submit"
                              disabled={profileSaving}
                            >
                              {profileSaving ? "Saving..." : "Save Changes"}
                            </button>

                            <button
                              type="button"
                              className="account-cancel-btn"
                              onClick={() => setEditProfile(false)}
                            >
                              Cancel
                            </button>
                          </motion.form>
                        )}
                        {showOrders && (
                          <motion.div
                            className="auth-backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowOrders(false)}
                          >
                            <motion.div
                              className="auth-modal orders-modal"
                              initial={{ opacity: 0, scale: 0.9, y: 30 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                className="auth-close"
                                onClick={() => setShowOrders(false)}
                              >
                                <X size={20} />
                              </button>

                              <div className="auth-form-area">
                                <span className="auth-welcome">ANVISHOP SHOPPING</span>
                                <h2>My Orders</h2>
                                <p className="auth-subtitle">
                                  Track and manage your purchases.
                                </p>

                                {ordersLoading ? (
                                  <p>Loading your orders...</p>
                                ) : ordersError ? (
                                  <p>{ordersError}</p>
                                ) : orders.length === 0 ? (
                                  <div className="empty-state">
                                    <ShoppingBag size={40} />
                                    <h3>No orders yet</h3>
                                    <p>Your orders will appear here after checkout.</p>
                                  </div>
                                ) : (
                                  <div className="orders-list">
                                    {orders.map((order) => (
                                      <div className="order-card" key={order.id}>
                                        <div className="order-card-heading">
                                          <strong>#{order.order_number}</strong>
                                          <span>{order.status}</span>
                                        </div>

                                        <p>
                                          {new Date(order.created_at).toLocaleDateString("en-IN")}
                                        </p>

                                        <div className="order-products">
                                          {order.order_items?.map((item) => (
                                            <div key={item.id} className="order-product">
                                              <span>{item.product_name}</span>
                                              <strong>{money(item.line_total)}</strong>
                                            </div>
                                          ))}
                                        </div>

                                        <div className="order-card-footer">
                                          <span>{order.payment_method} · {order.payment_status}</span>
                                          <strong>{money(order.total)}</strong>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                <button
                                  className="account-cancel-btn"
                                  onClick={() => {
                                    setShowOrders(false);
                                    setShowAccount(true);
                                  }}
                                >
                                  Back to My Account
                                </button>
                              </div>
                            </motion.div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <button
                        className="auth-submit"
                        onClick={handleLogout}
                        disabled={authLoading}
                      >
                        {authLoading ? "Please wait..." : "Logout"}
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
              {showAddresses && (
                <motion.div
                  className="auth-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowAddresses(false)}
                >
                  <motion.div
                    className="auth-modal orders-modal"
                    initial={{ opacity: 0, scale: 0.9, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="auth-close"
                      onClick={() => setShowAddresses(false)}
                    >
                      <X size={20} />
                    </button>

                    <div className="auth-form-area">
                      <span className="auth-welcome">ANVISHOP DELIVERY</span>
                      <h2>My Addresses</h2>
                      <p className="auth-subtitle">
                        Manage your delivery addresses.
                      </p>

                      {addressesError && <p>{addressesError}</p>}

                      <form onSubmit={handleAddressSubmit} className="address-form">
                        <h3>{editingAddress ? "Edit Address" : "Add New Address"}</h3>

                        <input
                          placeholder="Full Name"
                          value={addressForm.full_name}
                          onChange={(e) => setAddressForm({
                            ...addressForm,
                            full_name: e.target.value
                          })}
                          required
                        />

                        <input
                          placeholder="Phone Number"
                          type="tel"
                          value={addressForm.phone}
                          onChange={(e) => setAddressForm({
                            ...addressForm,
                            phone: e.target.value
                          })}
                          required
                        />

                        <input
                          placeholder="Address Line 1"
                          value={addressForm.address_line1}
                          onChange={(e) => setAddressForm({
                            ...addressForm,
                            address_line1: e.target.value
                          })}
                          required
                        />

                        <input
                          placeholder="Address Line 2 (Optional)"
                          value={addressForm.address_line2}
                          onChange={(e) => setAddressForm({
                            ...addressForm,
                            address_line2: e.target.value
                          })}
                        />

                        <select
                          value={addressForm.state}
                          onChange={(e) => setAddressForm({
                            ...addressForm,
                            state: e.target.value,
                            district: ""
                          })}
                          required
                        >
                          <option value="">Select State</option>
                          {indiaStates.map((state) => (
                            <option key={state.code} value={state.name}>
                              {state.name}
                            </option>
                          ))}
                        </select>

                        <select
                          value={addressForm.district}
                          onChange={(e) => setAddressForm({
                            ...addressForm,
                            district: e.target.value
                          })}
                          required
                          disabled={!addressForm.state}
                        >
                          <option value="">Select District</option>
                          {availableDistricts.map((district) => (
                            <option key={district} value={district}>
                              {district}
                            </option>
                          ))}
                        </select>
                        <select
                          value={addressForm.state}
                          onChange={(e) => setAddressForm({
                            ...addressForm,
                            state: e.target.value,
                            district: ""
                          })}
                          required
                        >
                          <option value="">Select State</option>
                          {indiaStates.map((state) => (
                            <option key={state.code} value={state.name}>
                              {state.name}
                            </option>
                          ))}
                        </select>

                        <input
                          placeholder="Postal Code"
                          value={addressForm.postal_code}
                          onChange={(e) => setAddressForm({
                            ...addressForm,
                            postal_code: e.target.value
                          })}
                          required
                        />

                        <input
                          placeholder="Country"
                          value={addressForm.country}
                          onChange={(e) => setAddressForm({
                            ...addressForm,
                            country: e.target.value
                          })}
                          required
                        />

                        <label className="address-default">
                          <input
                            type="checkbox"
                            checked={addressForm.is_default}
                            onChange={(e) => setAddressForm({
                              ...addressForm,
                              is_default: e.target.checked
                            })}
                          />
                          Set as default address
                        </label>

                        <button
                          type="submit"
                          className="auth-submit"
                          disabled={addressSaving}
                        >
                          {addressSaving ? "Saving..." : editingAddress ? "Update Address" : "Save Address"}
                        </button>

                        {editingAddress && (
                          <button
                            type="button"
                            className="account-cancel-btn"
                            onClick={() => {
                              setEditingAddress(null);
                              setAddressForm({
                                full_name: "",
                                phone: "",
                                address_line1: "",
                                address_line2: "",
                                city: "",
                                state: "",
                                district: "",
                                postal_code: "",
                                country: "India",
                                is_default: false
                              });
                            }}
                          >
                            Cancel Editing
                          </button>
                        )}
                      </form>

                      <div className="saved-addresses">
                        <h3>Saved Addresses</h3>

                        {addressesLoading ? (
                          <p>Loading addresses...</p>
                        ) : addresses.length === 0 ? (
                          <p>No saved addresses yet.</p>
                        ) : (
                          addresses.map((address) => (
                            <div className="order-card" key={address.id}>
                              <div className="order-card-heading">
                                <strong>{address.full_name}</strong>
                                {address.is_default && <span>Default</span>}
                              </div>

                              <p>
                                {address.phone}<br />
                                {address.address_line1}<br />
                                {address.address_line2}<br />
                                {address.city}, {address.district}<br />
                                {address.state} - {address.postal_code}<br />
                                {address.country}
                              </p>

                              <div className="address-actions">
                                <button type="button" onClick={() => startEditAddress(address)}>
                                  Edit
                                </button>
                                <button type="button" onClick={() => deleteAddress(address.id)}>
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <button
                        className="account-cancel-btn"
                        onClick={() => {
                          setShowAddresses(false);
                          setShowAccount(true);
                        }}
                      >
                        Back to My Account
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
            {filteredProducts.length === 0 && (
              <div className="empty-state">
                <Heart size={40} />
                <h3>
                  {showWishlist
                    ? "Your wishlist is empty"
                    : "No products found"}
                </h3>
                <p>
                  {showWishlist
                    ? "Save your favourite products here."
                    : "Try searching for something else."}
                </p>
                <button
                  className="add-btn"
                  onClick={() => {
                    setShowWishlist(false);
                    setCategory("All");
                    setSearch("");
                  }}
                >
                  Explore Products
                </button>
              </div>
            )}
          </div>

          {filteredProducts.length === 0 && (
            <div className="empty-state">
              <Search size={35} />
              <h3>No products found</h3>
              <p>Try another search or category.</p>
              <button onClick={() => {
                setSearch("");
                setCategory("All");
              }}>Show all products</button>
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <div className="footer-logo">anvi<span>shop.</span></div>
        <p>Everyday finds. A little extra delight.</p>
        <div>© 2026 AnviShop. All rights reserved.</div>
      </footer>

      <AnimatePresence>
        {selected && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              className="product-modal"
              initial={{ opacity: 0, y: 35, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 25 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="close-btn" onClick={() => setSelected(null)}><X /></button>
              <div className="modal-gallery">
                <img src={selected.images[activeImage]} alt={selected.name} />
                <div className="thumbnails">
                  {selected.images.map((img, i) => (
                    <button
                      key={i}
                      className={activeImage === i ? "thumb-active" : ""}
                      onClick={() => setActiveImage(i)}
                    >
                      <img src={img} alt={`${selected.name} view ${i + 1}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="modal-info">
                <span className="product-category">{selected.category}</span>
                <h2>{selected.name}</h2>
                <div className="rating">
                  <Star size={16} fill="currentColor" />
                  <b>{selected.rating}</b>
                  <span>({selected.reviews} reviews)</span>
                </div>
                <div className="modal-price">
                  <strong>{money(selected.price)}</strong>
                  <del>{money(selected.oldPrice)}</del>
                  <span>{Math.round((1 - selected.price / selected.oldPrice) * 100)}% OFF</span>
                </div>
                <p>{selected.description}</p>
                <div className="stock">In stock — {selected.stock} available</div>
                <button className="primary-btn modal-add" onClick={() => addToCart(selected)}>
                  <ShoppingBag size={18} /> Add to Cart
                </button>
                <button className="modal-wishlist" onClick={() => toggleWishlist(selected.id)}>
                  <Heart size={18} /> {wishlist.includes(selected.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCart && (
          <motion.div className="cart-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCart(false)}>
            <motion.div className="cart-drawer" initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }} onClick={(e) => e.stopPropagation()}>
              <div className="cart-heading">
                <h2>Your Shopping Bag ({cartCount})</h2>
                <button onClick={() => setShowCart(false)}><X /></button>
              </div>
              {cart.length === 0 ? (
                <div className="empty-state">
                  <ShoppingBag size={40} />
                  <h3>Your cart is empty</h3>
                  <p>Discover something wonderful.</p>
                </div>
              ) : (
                <>
                  <div className="cart-items">
                    {cart.map((item) => (
                      <div className="cart-item" key={item.id}>
                        <img src={item.images[0]} alt={item.name} />
                        <div className="cart-item-info">
                          <b>{item.name}</b>
                          <strong>{money(item.price)}</strong>
                          <div className="quantity">
                            <button onClick={() => changeQuantity(item.id, -1)}><Minus size={14} /></button>
                            <span>{item.quantity}</span>
                            <button onClick={() => changeQuantity(item.id, 1)}><Plus size={14} /></button>
                            <button className="remove-item" onClick={() => setCart((old) => old.filter((x) => x.id !== item.id))}><Trash2 size={15} /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="cart-total">
                    <div><span>Subtotal</span><b>{money(cartTotal)}</b></div>
                    <p>Delivery and taxes will be calculated at checkout.</p>
                    <button
                      className="primary-btn"
                      onClick={async () => {
                        if (!user) {
                          setShowCart(false);
                          setAuthMode("login");
                          setShowAuth(true);
                          return;
                        }

                        setCheckoutError("");
                        setSelectedAddressId("");
                        setShowCart(false);
                        await fetchAddresses();
                        setShowCheckout(true);
                      }}
                    >
                      Continue to Checkout <ArrowRight size={17} />
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
        {showCheckout && (
          <motion.div
            className="checkout-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="checkout-panel"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
            >
              <div className="checkout-header">
                <h2>Checkout</h2>
                <button onClick={() => setShowCheckout(false)}>
                  <X size={22} />
                </button>
              </div>

              <h3>Delivery Address</h3>

              {addressesLoading ? (
                <p>Loading addresses...</p>
              ) : addresses.length > 0 ? (
                <div className="checkout-addresses">
                  {addresses.map((address) => (
                    <label
                      key={address.id}
                      className="checkout-address-card"
                    >
                      <input
                        type="radio"
                        name="checkoutAddress"
                        value={address.id}
                        checked={selectedAddressId === address.id}
                        onChange={() => setSelectedAddressId(address.id)}
                      />

                      <div>
                        <strong>{address.full_name}</strong>
                        <p>{address.phone}</p>
                        <p>
                          {address.address_line1},
                          {address.address_line2}
                        </p>
                        <p>
                          {address.city}, {address.district},
                          {address.state} - {address.postal_code}
                        </p>
                        {address.is_default && <small>Default Address</small>}
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <p>No saved address found. Please add a delivery address.</p>
              )}

              <button
                className="secondary-btn"
                onClick={() => {
                  setShowCheckout(false);
                  setShowAddresses(true);
                }}
              >
                + Add / Manage Address
              </button>

              <h3>Order Summary</h3>

              <div className="checkout-summary">
                {cart.map((item) => (
                  <div key={item.id} className="checkout-summary-row">
                    <span>{item.name} × {item.quantity}</span>
                    <strong>
                      ₹{(Number(item.price) * Number(item.quantity)).toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))}

                <div className="checkout-total">
                  <strong>Total Amount</strong>
                  <strong>
                    ₹{cart.reduce(
                      (total, item) =>
                        total + Number(item.price) * Number(item.quantity),
                      0
                    ).toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>

              <h3>Payment Method</h3>
              <div className="checkout-payment">
                <strong>Cash on Delivery (COD)</strong>
                <p>Pay when your order is delivered.</p>
              </div>

              {checkoutError && (
                <p className="checkout-error">{checkoutError}</p>
              )}

              <button
                className="primary-btn"
                onClick={handlePlaceOrder}
                disabled={
                  checkoutLoading ||
                  !selectedAddressId ||
                  cart.length === 0
                }
              >
                {checkoutLoading ? "Placing Order..." : "Place Order"}
                {!checkoutLoading && <ArrowRight size={17} />}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {showAuth && (
        <motion.div
          className="auth-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShowAuth(false)}
        >
          <motion.div
            className="auth-modal"
            initial={{ opacity: 0, scale: 0.82, y: 45, rotateX: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 25 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="auth-close"
              onClick={() => setShowAuth(false)}
            >
              <X size={20} />
            </button>

            <div className="auth-visual">
              <div className="auth-orb auth-orb-one" />
              <div className="auth-orb auth-orb-two" />

              <span className="auth-brand">
                anvi<span>shop.</span>
              </span>

              <div className="auth-visual-content">
                <span className="auth-eyebrow">A BETTER WAY TO SHOP</span>
                <h2>
                  Shopping<br />
                  feels like <span>magic.</span>
                </h2>
                <p>
                  Discover your favourites, enjoy exclusive experiences
                  and make every moment special.
                </p>
                <div className="auth-trust">✦ YOUR STYLE. YOUR WORLD.</div>
              </div>

              <div className="auth-decoration">✦</div>
            </div>

            <div className="auth-form-area">
              <div className="auth-tabs">
                <button
                  className={authMode === "login" ? "active" : ""}
                  onClick={() => setAuthMode("login")}
                >
                  Login
                </button>

                <button
                  className={authMode === "signup" ? "active" : ""}
                  onClick={() => setAuthMode("signup")}
                >
                  Create Account
                </button>
              </div>

              <motion.div
                key={authMode}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <span className="auth-welcome">
                  {authMode === "login" ? "WELCOME BACK" : "JOIN ANVISHOP"}
                </span>

                <h2>
                  {authMode === "login"
                    ? "Hello again!"
                    : "Create your account."}
                </h2>

                <p className="auth-subtitle">
                  {authMode === "login"
                    ? "Sign in to continue your shopping journey."
                    : "A wonderful shopping experience starts here."}
                </p>

                <form onSubmit={handleAuthSubmit}>
                  {authMode === "signup" && (
                    <label className="auth-field">
                      <span>Full Name</span>
                      <input
                        type="text"
                        placeholder="Enter your full name"
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                      />
                    </label>
                  )}
                  {authMode === "signup" && (
                    <label className="auth-field">
                      <span>Mobile Number</span>
                      <input
                        type="tel"
                        placeholder="Enter your mobile number"
                        autoComplete="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        maxLength={10}
                        pattern="[0-9]{10}"
                        required
                      />
                    </label>
                  )}
                  <label className="auth-field">
                    <span>Email Address</span>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      required
                    />
                  </label>

                  <label className="auth-field">
                    <span>{forgotMode ? "New Password" : "Password"}</span>
                    <div className="auth-password">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder={
                          forgotMode
                            ? "Enter your new password"
                            : "Enter your password"
                        }
                        autoComplete="new-password"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        minLength={6}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </label>

                  {authMode === "login" && !forgotMode && (
                    <button
                      type="button"
                      className="auth-forgot"
                      onClick={handleForgotPassword}
                      disabled={authLoading}
                    >
                      Forgot password?
                    </button>
                  )}

                  <button className="auth-submit" type="submit" disabled={authLoading}>
                    {authLoading
                      ? "Please wait..."
                      : forgotMode
                        ? "Update Password"
                        : authMode === "login"
                          ? "Sign In"
                          : "Create Account"}
                    <ArrowRight size={18} />
                  </button>
                </form>
                {authMessage && (
                  <p
                    style={{
                      color: authMessage.toLowerCase().includes("success") ||
                        authMessage.toLowerCase().includes("created")
                        ? "green"
                        : "red",
                      fontSize: "13px",
                      marginTop: "12px",
                    }}
                  >
                    {authMessage}
                  </p>
                )}
                <div className="auth-switch">
                  {authMode === "login"
                    ? "New to AnviShop?"
                    : "Already have an account?"}

                  <button
                    onClick={() =>
                      setAuthMode(
                        authMode === "login" ? "signup" : "login"
                      )
                    }
                  >
                    {authMode === "login" ? "Create Account" : "Login"}
                  </button>
                </div>

                <div className="auth-secure">
                  <ShieldCheck size={15} />
                  Your shopping experience matters to us.
                </div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div >
      )}
    </div >
  );
}

export default App;