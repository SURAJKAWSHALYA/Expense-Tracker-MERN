import PublicPageLayout from '../../components/layout/PublicPageLayout';
import Pricing from '../../components/layout/Pricing';

export default function PricingPage() {
  return (
    <PublicPageLayout>
      <div className="pt-6">
        <Pricing />
      </div>
    </PublicPageLayout>
  );
}
