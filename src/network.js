// This computer's address on the Wi-Fi. Virtual machines, Docker and VPNs add fake networks that no phone can reach.
const VIRTUAL = /^(v|br|docker|u?tun|tap|wg|zt|tailscale)/i; // vEthernet, VirtualBox, vmnet, veth, virbr, br-…

export function lanAddress(interfaces) {
  const found = Object.entries(interfaces).flatMap(([name, list]) => list.filter((a) => a.family === "IPv4" && !a.internal && !a.address.startsWith("169.254.")).map((a) => ({ name, address: a.address })));
  return (found.find((a) => !VIRTUAL.test(a.name)) ?? found[0])?.address;
}

export const REPOSITORY = "https://github.com/louislgtpro/tubes-et-bobines";
export const CONTACT = "llegoutpro@gmail.com";

// Port 80 gives the shortest address to type; the others are used if it is taken.
export const PORTS = process.env.PORT ? [Number(process.env.PORT)] : [80, 8080, 8081, 8082];
export const localUrl = (port) => `http://localhost${port === 80 ? "" : `:${port}`}`;
