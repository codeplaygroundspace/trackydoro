const Footer = () => {
  return (
    <footer>
      <div className="max-w-7xl mx-auto px-4 py-4 md:px-8">
        <div className="flex justify-center md:justify-end text-sm text-muted-foreground">
          <span>©Trackydoro {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
