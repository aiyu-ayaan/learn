fn main() {
    let small = 7;
    let boxed = Box::new(7);
    println!("{}", small + *boxed);
}
