// An email address Cloudflare's Email Obfuscation leaves alone (<!--email_off-->), so people and agents
// fetching the HTML see the real address instead of /cdn-cgi/l/email-protection.
export default function Email({ address, className = '' }) {
  return (
    <a href={`mailto:${address}`} className={className}>
      <span dangerouslySetInnerHTML={{ __html: `<!--email_off-->${address}<!--/email_off-->` }} />
    </a>
  );
}
