fn main() {
    let a = 5;
    let b = a;
    let s1 = String::from("hi");
    let s2 = s1.clone();
    println!("{a} {b} {s1} {s2}");
}
