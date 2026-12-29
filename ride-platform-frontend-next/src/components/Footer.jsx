import BrandMark from "./BrandMark";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-ground/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-28 md:pb-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <BrandMark size="sm" />
          <div className="flex flex-wrap gap-6 text-sm text-ink-muted">
            <a href="#" className="hover:text-ink transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-ink transition-colors">
              Terms of Service
            </a>
            <a href="#" className="hover:text-ink transition-colors">
              Contact
            </a>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-line flex flex-col sm:flex-row justify-between gap-2 text-xs text-ink-muted">
          <p>&copy; {new Date().getFullYear()} RiderSync Platform.</p>
          <p>Built for coordinated group riding and live route sync.</p>
        </div>
      </div>
    </footer>
  );
}
