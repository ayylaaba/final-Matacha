import Models from "../models/Models.js";

const distace_between = (circleCenter, point) =>{
    /////////////////////////////////
    const earth_r = 6356752
    const latitude_rest = circleCenter.latitude - point.latitude;
    const longitude_rest = circleCenter.longitude - point.longitude;

    const d = 2 * earth_r * Math.asin(
                                Math.sqrt(
                                    Math.pow(Math.sin(latitude_rest  * (Math.PI / 180) / 2), 2)
                                    + 
                                    Math.cos(circleCenter.latitude * (Math.PI / 180))
                                    * 
                                    Math.cos(point.latitude * (Math.PI / 180))
                                    *
                                    Math.pow(Math.sin(longitude_rest * (Math.PI / 180) / 2), 2)
                                ));
    return d;
}

export const Research = async (req, res) => {
    try{
        const this_user_id = req.user.id;
        const {
            minFameRating,
            maxFameRating,
            minAge,
            maxAge,
            lat,
            lng,
            radius,
            interestTags,
        } = req.query
    
        const filter_by_location = lat && lng && radius;
        const filter_by_age = minAge && maxAge;
        const filter_by_fameRating = minFameRating && maxFameRating;
        const filter_by_interests = interestTags;

        const selected_interests = filter_by_interests ? interestTags.split(",") : [];
        if (minAge && !maxAge || !minAge && maxAge)
            return res.status(400).json({
                message: `Bad Request: ${minAge ? 'minAge' : 'maxAge'} was provided without ${minAge ? 'maxAge' : 'minAge'}.`
            });

        const allUsers = (await Models.User.all()).filter(user => user.id !== this_user_id);

        console.log("all users fetched for research:", allUsers);
        console.log("selected interests:", selected_interests);
        const result = [];
        for (const user of allUsers) {
            const profile = await Models.Profile.findById(user.id);
            // console.log("user profile:", profile);
            try {
                profile.interests =
                    typeof profile.interests === "string"
                    ? JSON.parse(profile.interests)
                    : profile.interests || [];
                console.log("profile interests:", profile.interests);
            } catch {
                profile.interests = [];
            }
            const location = await Models.Location.findById(user.location);
            const distance = Math.floor(distace_between({ latitude: lat, longitude: lng }, location));
            console.log(location, "----------->", distance);
            if (filter_by_age) {
                if (user.age < minAge || user.age > maxAge) {
                    continue;
                }
            }
            if (filter_by_location) {
                if (distance > radius) {
                    continue;
                }
            }
            if (filter_by_interests) {
                const hasCommonInterest = profile.interests.some(interest =>
                    selected_interests
                        .map(i => i.toLowerCase())
                        .includes(interest.toLowerCase())
                );

                if (!hasCommonInterest) {
                    continue;
                }
            }
            if (filter_by_fameRating) {
                if (profile.famerating < minFameRating || profile.famerating > maxFameRating) {
                    continue;
                }
            }
            // console.log("user profile::::::::::::", profile);
            // console.log("User passed filters:", user.id);
            result.push({...user,
                location: {
                    lat: location.latitude,
                    lng: location.longitude,
                    distance,
                    city: location.city,
                    country: location.country
                },
                famerating: profile.famerating,
                matchInteresetTags: profile.interests.filter(interest => selected_interests.includes(interest)),
                interests: profile.interests
            });
        }
        console.log(`Found ${result.length} users matching the criteria.`);
        // console.log("Research results:", result);
        return res.json(result);
    }
    catch(e){
        return res.status(500).json({message: "Server Error!"});
    }
}