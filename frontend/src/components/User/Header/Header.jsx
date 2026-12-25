import "./Header.css";

const Header = () => {
  return (
    <section className="header-section">
      <div className="header-overlay">
        <div className="header-content">
          <h1>Delicious Meals, Delivered Fast</h1>
          <p>
            Experience a wide variety of dishes crafted to perfection. From
            spicy delights to sweet treats, we bring flavor right to your
            doorstep. Your cravings, our passion.
          </p>
          <button className="cta-button">Explore Menu</button>
        </div>
      </div>
    </section>
  );
};

export default Header;
