fn main() {
    let outer = String::from("outer");
    {
        let inner = String::from("inner");
        println!("{inner}");
    }
    println!("{outer}");
}
