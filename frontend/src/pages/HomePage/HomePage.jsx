import HeroSection from '../../components/home/HeroSection/HeroSection.jsx';
import FeatureSection from '../../components/home/FeatureSection/FeatureSection.jsx';
import GetstartSection from '../../components/home/GetstartSection/GetstartSection.jsx';
import CreditSystemSection from '../../components/home/CreditSystemSection/CreditSystemSection.jsx';
import Navbar from '../../components/Navbar/Navbar';

const HomePage = () => {
  return (
    <div>
      <Navbar />
      <HeroSection />
      <GetstartSection />
      <FeatureSection />
      <CreditSystemSection />
    </div>
  )
}

export default HomePage
