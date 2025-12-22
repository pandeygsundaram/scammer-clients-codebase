"use client"
import { ArrowLeft, Share2, Heart, CheckCircle, Clock, Star, Eye, ChevronLeft, ChevronRight, LucideGalleryThumbnails, HomeIcon, Mic, Layers, Sliders, Music } from 'lucide-react';
import StudioCard from './StudioCard';
import { useState } from 'react';
import RatePlan from './RatePlan';
import Service from './Service';
import Features from './Features';
import Deliverables from './Deliverables';
import RentalPolicy from './RentalPolicy';


export default function MainContent() {
    const [selected, setSelected] = useState<number>(1)
    const [selectedService, setSelectedService] = useState<any>(null);

    const thumbnails = [
        '/images/mainphoto.avif', // optional main image
        'https://images.pexels.com/photos/167636/pexels-photo-167636.jpeg?auto=compress&cs=tinysrgb&w=200', // guitar
        'https://images.pexels.com/photos/164743/pexels-photo-164743.jpeg?auto=compress&cs=tinysrgb&w=200', // piano
        'https://images.pexels.com/photos/995301/pexels-photo-995301.jpeg?auto=compress&cs=tinysrgb&w=200', // drums
        //   'https://images.pexels.com/photos/709552/pexels-photo-709552.jpeg?auto=compress&cs=tinysrgb&w=200', // violin
    ];

    const [activePhoto, setActivePhoto] = useState<string>(thumbnails[0])


    const recentWork =
        [
            {
                "title": "RRR",
                "star": "N. T. Rama Rao Jr.",
                "type": "Feature Film",
                "status": "Blockbuster",
                "image": '/images/mainphoto.avif',
            },
            {
                "title": "Kantara",
                "star": "Rishab Shetty",
                "type": "Feature Film",
                "status": "Blockbuster",
                "image": '/images/mainphoto.avif',
            },
            {
                "title": "Pushpa: The Rise",
                "star": "Allu Arjun",
                "type": "Feature Film",
                "status": "Viral",
                "image": '/images/mainphoto.avif',
            },
            {
                "title": "Farzi",
                "star": "Shahid Kapoor",
                "type": "Web Series",
                "status": "Viral",
                "image": '/images/mainphoto.avif',
            }
        ]



    return (
        <div className="flex-1 mx-auto p-4 overflow-y-auto">

            <div className="">
                <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                    <span className="text-sm">Back to Search</span>
                </button>

                <div className="lg:flex gap-6">
                    <div className="flex flex-col lg:w-8/12">
                        <div className=" bg-white p-6 mb-6 rounded-4xl flex gap-4 mb-6nshadow border border-gray-300">
                            <div className="w-24 hidden lg:flex bg-white py-2 flex-col items-center gap-6 overflow-y-auto">
                                {thumbnails.map((thumb, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => { setActivePhoto(thumb) }}
                                        className="cursor-pointer w-20 h-20 rounded-xl overflow-hidden hover:ring-2 hover:ring-blue-500 transition-all flex-shrink-0"
                                    >
                                        <img
                                            src={thumb}
                                            alt={`Thumbnail ${idx + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                            <div className="lg:flex-1">
                                <div className="bg-white rounded-4xl overflow-hidden mb-6">
                                    <div className="relative bg-gray-900">
                                        <img
                                            src={activePhoto}
                                            alt="Studio"
                                            className=" w-full h-56 sm:h-72 md:h-full object-cover
                                                mx-auto rounded-lg "
                                        />
                                        <div className="absolute top-4 right-4 flex gap-2">
                                            <button className="bg-white hover:bg-gray-100 p-2 rounded-full transition-colors">
                                                <Share2 className="w-5 h-5 text-gray-700" />
                                            </button>
                                            <button className="bg-white hover:bg-gray-100 p-2 rounded-full transition-colors">
                                                <Heart className="w-5 h-5 text-gray-700" />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                        <div className="lg:flex gap-4 mb-4">
                            <div className="flex-col lg:w-7/12 gap-4">
                                <StudioCard />
                                <StudioCard />
                            </div>

                            <div className=" bg-white p-6 lg:w-5/12  rounded-4xl flex flex-col  overflow-y-auto ">
                                <h3 className="text-xl font-semibold mb-4">Recent Work</h3>

                                {recentWork.map((recent, idx) => (
                                    <div key={idx} className="flex gap-2 mb-6">
                                        <div
                                            key={idx}
                                            className="w-16 h-22 rounded-xl overflow-hidden hover:ring-2 hover:ring-blue-500 transition-all flex-shrink-0"
                                        >
                                            <img
                                                src={recent.image}
                                                alt={`Thumbnail ${idx + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="flex flex-col justify-between">
                                            <div className="">
                                                <span className="font-bold text-md">{recent.title}</span>
                                                <div className="text-xs text-gray-600 p-1 bg-gray-100 rounded-xl"><span>{recent.type}</span></div>
                                            </div>
                                            <div className=" flex text-xs text-gray-600 gap-1">
                                                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                                                <span>{recent.status}</span>
                                            </div>

                                        </div>

                                    </div>
                                ))}

                            </div>
                        </div>
                    </div>


                    <div className="lg:w-4/12">
                        <div className="bg-white rounded-4xl p-6 sticky top-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold text-gray-900">Commercial Quote</h3>
                                <span className="bg-green-100 text-green-700 text-xs font-semibold px-2 py-1 rounded">Verified</span>
                            </div>

                            <div className="space-y-6">
                                <Service selectedService={selectedService} setSelectedService={setSelectedService} />
                                <RatePlan selected={selected} setSelected={setSelected} />
                                <Deliverables />

                                {/* <div className="space-y-2 bg-blue-50 p-4 rounded-lg">
                                    <p className="text-xs font-semibold text-gray-600 uppercase">Deliverables & Mastering</p>
                                    <div className="space-y-2">
                                        {[
                                            { name: 'RAW MONO WAV', price: '+₹2,500', desc: 'Session File' },
                                            { name: 'COMBINED MIX', price: '+₹3,500', desc: 'Combined dialogue track' },
                                            { name: 'SYNC SESSION', price: '+₹5,000', desc: 'Dialogue synced with video' }
                                        ].map((item) => (
                                            <label key={item.name} className="flex items-start gap-3 cursor-pointer">
                                                <input type="checkbox" className="mt-1" />
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-gray-900">{item.name}</p>
                                                    <p className="text-xs text-gray-600">{item.desc}</p>
                                                </div>
                                                <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">{item.price}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div> */}

                                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors">
                                    Get Quote
                                </button>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
            <div className="grid lg:grid-cols-3 gap-4 mb-4 ">
                {Array.from({ length: 8 }).map((_, idx) => (
                    <Features key={idx} />
                ))}
            </div>
            <RentalPolicy />
        </div>
    );
}





