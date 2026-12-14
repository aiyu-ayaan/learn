fn shout(mut text: String) -> String {
    text.push('!');
    text
}

fn main() {
    let quiet = String::from("hey");
    let loud = shout(quiet);
    println!("{loud}");
}
