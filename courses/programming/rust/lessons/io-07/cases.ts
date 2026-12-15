// Results from real runs with rustc 1.100.1 (edition 2024) on Linux loopback (127.0.0.1).
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'SocketAddr',
    code: `let v4: SocketAddr = "127.0.0.1:8080".parse().unwrap();
let v6: SocketAddr = "[::1]:8080".parse().unwrap();
println!("v4: ip={} port={} is_ipv4={}", v4.ip(), v4.port(), v4.is_ipv4());
println!("v6: ip={} port={} is_ipv6={}", v6.ip(), v6.port(), v6.is_ipv6());`,
    mark: ['127.0.0.1:8080', '[::1]:8080'],
    title: 'IP address plus port number',
    result: `v4: ip=127.0.0.1 port=8080 is_ipv4=true
v6: ip=::1 port=8080 is_ipv6=true`,
    say: 'A SocketAddr is an enum holding either a SocketAddrV4 or a SocketAddrV6. IPv6 addresses use square brackets around the address so the port colon is unambiguous.',
  },
  {
    name: 'Port 0',
    code: `let listener = TcpListener::bind("127.0.0.1:0")?;
println!("bound to {}", listener.local_addr()?);`,
    mark: ['127.0.0.1:0', 'local_addr()'],
    title: 'Ask the OS for a free port',
    result: `bound to 127.0.0.1:36803`,
    say: 'Port 0 tells the operating system to assign an unused port. local_addr() returns the address you got (36803 in this run; the number changes from run to run).',
  },
  {
    name: 'TCP stream',
    code: `let listener = TcpListener::bind("127.0.0.1:0")?;
let mut client = TcpStream::connect(listener.local_addr()?)?;
let (mut server, _) = listener.accept()?;

client.write_all(b"one")?;
client.write_all(b"two")?;
client.shutdown(Shutdown::Write)?;

let mut buf = [0u8; 32];
let n = server.read(&mut buf)?;
println!("read {n} bytes: {:?}", std::str::from_utf8(&buf[..n]).unwrap());`,
    mark: ['write_all(b"one")', 'write_all(b"two")', 'shutdown(Shutdown::Write)'],
    title: 'One continuous stream of bytes',
    result: `read 6 bytes: "onetwo"`,
    say: 'Two write_all calls arrived in one read call as "onetwo". TCP guarantees order and delivery, not message boundaries: if you need separate messages, add a delimiter or length prefix.',
  },
  {
    name: 'UDP datagrams',
    code: `let receiver = UdpSocket::bind("127.0.0.1:0")?;
let sender = UdpSocket::bind("127.0.0.1:0")?;

sender.send_to(b"one", receiver.local_addr()?)?;
sender.send_to(b"two", receiver.local_addr()?)?;

let mut buf = [0u8; 32];
for i in 1..=2 {
    let (n, from) = receiver.recv_from(&mut buf)?;
    println!(
        "datagram {i}: {:?} (same sender: {})",
        std::str::from_utf8(&buf[..n]).unwrap(),
        from == sender.local_addr()?
    );
}`,
    mark: ['send_to', 'recv_from'],
    title: 'Separate messages, no connection',
    result: `datagram 1: "one" (same sender: true)
datagram 2: "two" (same sender: true)`,
    say: 'UDP has no listen or accept step. Each send_to sends one datagram, and each recv_from delivers one datagram along with the sender SocketAddr.',
  },
  {
    name: 'Short UDP buffer',
    code: `sender.send_to(b"hello world", receiver.local_addr()?)?;
let mut small = [0u8; 5];
let (n, _) = receiver.recv_from(&mut small)?;
println!("got {n} bytes: {:?}", std::str::from_utf8(&small[..n]).unwrap());`,
    mark: ['[0u8; 5]'],
    title: 'Excess bytes in a datagram are discarded',
    result: `got 5 bytes: "hello"`,
    say: 'Unlike TCP, where unread bytes stay in the stream for the next read, a UDP buffer that is too small truncates that datagram and drops the rest of it.',
  },
  {
    name: 'Closed port',
    code: `let listener = TcpListener::bind("127.0.0.1:0")?;
let addr = listener.local_addr()?;
drop(listener);
let conn = TcpStream::connect(addr);
println!("{conn:?}");`,
    mark: ['drop(listener)', 'TcpStream::connect(addr)'],
    title: 'Nobody is listening on that port',
    result: `Err(Os { code: 111, kind: ConnectionRefused, message: "Connection refused" })`,
    say: 'Once the listener is dropped, nothing listens on addr. TcpStream::connect returns an io::Error with kind ConnectionRefused.',
  },
];
