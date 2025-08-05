import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken'
import authenticationToken from './utilities.js'
import User from './models/user.model.js'
import Note from './models/note.modul.js'

dotenv.config();
mongoose.connect(process.env.MONGO_URI)

const app = express();

app.use(express.json());

app.use(
    cors({
        origin: "*"
    })
);

app.get('/', (req, res) => {
    res.json({ data: "Server is running on ...." });
});

app.post("/create-account",async(req,res)=>{
    const {fullName, email, password} = req.body;

    if(!fullName){
        return res
            .status(400)
            .json({
                error:true ,
                message:"Full name is required"
            })
    }

    if(!email){
        return res
            .status(400)
            .json({
                error:true ,
                message:"Full email is required"
            })
    }

     if(!password){
        return res
            .status(400)
            .json({
                error:true ,
                message:"Full password is required"
            })
    }

    const oldUser = await User.findOne({email: email})

    if(oldUser){
        return res.json({
            error:true,
            message:"User alredy created account..."
        })
    }

    const user = new User({
        fullName,
        email,
        password
    })

    await user.save()

    const accessToken = jwt.sign({ id: user._id }, process.env.ACCESS_TOKEN_SECRET, {
  expiresIn: "3600m",
});

    return res.json({
        error:false,
        user,
        accessToken,
        message: "Registration Successfull"
    })
})

app.post("/login",async (req,res)=>{
    const {email,password} = req.body
    if(!email){
        return res.status(400).json({message:"email is required"})
    }

    if(!password){
        return res.status(400).json({message:"password is required"})
    }

    const userInfo = await User.findOne({email: email})

    if(!userInfo){
        return res.status(400).json({message: "user not found"})
    }

    if(userInfo.email == email && userInfo.password == password){
        const accessToken = jwt.sign({ id: userInfo._id }, process.env.ACCESS_TOKEN_SECRET, {
            expiresIn: "3600m",
        });
        return res.json({
            error:false,
            message:"Login Successfull",
            email,
            accessToken,
        })
    }else{
        return res.status(400).json({
            error:true,
            message:"Invalid Credentials"
        })
    }

})

app.post("/add-note",  authenticationToken, async(req,res)=>{
    const {title,content,tags}= req.body
    const {id} = req.user

    if(!title){
        return res.status(400).json({message:"titile is required"})
    }

    if(!content){
        return res.status(400).json({message:"content is required"})
    }

    try{
        const note = new Note({
            title,
            content,
            tags:tags || [],
            userId:id,
        })

        await note.save()

        return res.json({
            error:false,
            note,
            message:"note added successfully"
        })
    } catch (error){
        return res.status(500).json({
            error:true,
            message:"Internal Server Error"
        })
    }
})

app.put("/edit-note/:noteId",  authenticationToken, async(req,res)=>{
    const noteId = req.params.noteId
    const {title,content,tags,isPinned}=req.body
    const user=req.user

    if(!title && !content && !tags){
        return res
            .status(400)
            .json({
                error:true,
                message:"no changes provided"
            })
    }

    try{
        const note = await Note.findOne({
            _id:noteId,
            userId:user.id
        })
        if(!note){
            return res.status(400).json({error:true,message:"note not found"})
        }
        if(title) note.title = title
        if(content) note.content = content
        if(tags) note.tags = tags
        if(isPinned) note.isPinned = isPinned

        await note.save()

        return res.json({
            error:false,
            note,
            message:"note updated"
        })
    }catch (error){
        res.json({ 
            error:true,
            message:"internal server error"
        })
    }

})

app.get("/get-all-notes", authenticationToken,async (req,res)=>{
    const user = req.user

    try{
        const notes = await Note.find({userId:user.id}).sort({isPinned:-1})

        return res.json({
            error:false,
            notes,
            message:"All notes retrived successfully"
        })
    }catch (error){
        return res.status(500).json({
            error:true,
            message:"internal Server error"
        })
    }
})

app.delete("/delete-notes/:noteId", authenticationToken,async (req,res)=>{
    const noteId = req.params.noteId
    const user = req.user

    try{
        const note = Note.findOne({_id:noteId,userId:user.id})
        if(!note){
            return res.status(400).json({
                error:true,
                message:"Note not found"
            })
        }
        await Note.deleteOne({_id:noteId,userId:user.id})

        return res.json({
            error:false,
            message:"note is deleted successfull"
        })
    }catch (error){
        res.status(400).json({
            error:true,
            message:"Internal server error"
        })
    }
})

app.put("/edit-pin/:noteId",  authenticationToken, async(req,res)=>{
    const noteId = req.params.noteId
    const {isPinned}=req.body
    const user=req.user

    try{
        const note = await Note.findOne({
            _id:noteId,
            userId:user.id
        })
        if(!note){
            return res.status(400).json({error:true,message:"note not found"})
        }
        if(isPinned==true){ note.isPinned = true} else {note.isPinned =false}

        await note.save()

        return res.json({
            error:false,
            note,
            message:"pin updated"
        })
    }catch (error){
        res.json({ 
            error:true,
            message:"internal server error"
        })
    }
})

app.get("/get-user", authenticationToken, async (req, res) => {
    try {
        const { id } = req.user;

        if (!id) {
            return res.status(400).json({ message: "Missing user ID in token" });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.json({
            user:{
                id:user.id,
                fullName:user.fullName,
                email:user.email,
                createOn:user.createdOn
            },
            message: "User retrieved successfully"
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
});


app.listen(8000, () => {
    console.log('Server is running on port 8000');
});

export default app;