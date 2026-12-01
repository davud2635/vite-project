function Message()
{
    const name = "f";
    if (name)
        return <h1>hej! {name}</h1>;
    
    return <h1>Hello world!</h1>;
}

export default Message;
