fn add_one(n: &mut i32) {
    *n += 1;
}

fn main() {
    let mut count = 1;
    add_one(&mut count);
    println!("{count}");
}
